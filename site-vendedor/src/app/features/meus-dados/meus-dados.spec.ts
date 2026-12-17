import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServicoDeAvisos } from '../../core/avisos/servico-de-avisos';
import { interceptorDeErro } from '../../core/http/interceptor-de-erro';
import { MeusDados } from './meus-dados';

const DADOS = {
  agencia: '1234',
  bancoId: 2,
  bancoNome: '341 - Itaú',
  conta: '56789-0',
  cpf: '52998224725',
  email: 'nathan@exemplo.com',
  login: 'nlima',
  nome: 'Nathan Lima',
  pix: 'chave',
  telefone: '27999998888',
};

async function aguardar(
  fixture: ComponentFixture<MeusDados>,
  condicao: () => boolean,
): Promise<void> {
  for (let tentativa = 0; tentativa < 50; tentativa += 1) {
    await fixture.whenStable();
    if (condicao()) {
      return;
    }
    await new Promise((resolve) => setTimeout(resolve));
  }
  throw new Error('A condição esperada pelo teste não aconteceu a tempo!');
}

describe('MeusDados', () => {
  let controlador: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MeusDados],
      providers: [
        provideHttpClient(withInterceptors([interceptorDeErro])),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    controlador = TestBed.inject(HttpTestingController);
  });

  function elementoDe(fixture: ComponentFixture<MeusDados>): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  function campo(fixture: ComponentFixture<MeusDados>, id: string): HTMLInputElement {
    return elementoDe(fixture).querySelector(`#${id}`) as HTMLInputElement;
  }

  async function montar(): Promise<ComponentFixture<MeusDados>> {
    const fixture = TestBed.createComponent(MeusDados);
    await fixture.whenStable();
    controlador.expectOne('/bancos/selecao').flush([{ codigo: '341', id: 2, nome: 'Itaú' }]);
    controlador.expectOne('/portal/meus-dados/editar').flush(DADOS);
    await aguardar(fixture, () => elementoDe(fixture).querySelector('form') !== null);
    return fixture;
  }

  it('nome, CPF e login devem aparecer só para leitura', async () => {
    const fixture = await montar();

    const elemento = elementoDe(fixture);
    expect(elemento.querySelector('dl')?.textContent).toContain('Nathan Lima');
    expect(elemento.querySelector('dl')?.textContent).toContain('529.982.247-25');
    expect(elemento.querySelector('dl')?.textContent).toContain('nlima');
    expect(campo(fixture, 'nome')).toBeNull();
    expect(campo(fixture, 'cpf')).toBeNull();
    expect(campo(fixture, 'telefone').value).toBe('(27) 99999-8888');
    expect(
      (
        elemento.querySelector('#banco') as HTMLSelectElement
      ).selectedOptions[0].textContent?.trim(),
    ).toBe('341 - Itaú');
  });

  it('salvar deve mandar contato e pagamento e avisar', async () => {
    const fixture = await montar();
    const pix = campo(fixture, 'pix');
    pix.value = 'nova-chave';
    pix.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    (elementoDe(fixture).querySelector('form') as HTMLFormElement).dispatchEvent(
      new Event('submit', { cancelable: true }),
    );
    await fixture.whenStable();

    const requisicao = controlador.expectOne('/portal/meus-dados');
    expect(requisicao.request.method).toBe('PUT');
    expect(requisicao.request.body).toEqual({
      agencia: '1234',
      bancoId: 2,
      conta: '56789-0',
      email: 'nathan@exemplo.com',
      pix: 'nova-chave',
      telefone: '27999998888',
    });
    requisicao.flush({ ...DADOS, pix: 'nova-chave' });
    await aguardar(fixture, () => TestBed.inject(ServicoDeAvisos).avisos().length === 1);

    expect(TestBed.inject(ServicoDeAvisos).avisos()[0].mensagem).toBe(
      'Seus dados foram salvos com sucesso!',
    );
  });
});
