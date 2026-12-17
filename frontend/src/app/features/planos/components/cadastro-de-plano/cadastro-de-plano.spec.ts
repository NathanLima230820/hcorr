import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServicoDeAvisos } from '../../../../core/avisos/servico-de-avisos';
import { interceptorDeErro } from '../../../../core/http/interceptor-de-erro';
import { ServicoDePermissoes } from '../../../../core/permissoes/servico-de-permissoes';
import { CadastroDePlano } from './cadastro-de-plano';

const ATIVAS = [
  { id: 1, nome: 'Amil' },
  { id: 2, nome: 'Unimed Nacional' },
];

const EXISTENTE = {
  acomodacao: 'APARTAMENTO',
  ativo: true,
  codigoAns: '471234561',
  id: 5,
  nome: 'Essencial',
  operadoraId: 2,
  operadoraNome: 'Unimed Nacional',
};

async function aguardar(
  fixture: ComponentFixture<CadastroDePlano>,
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

describe('CadastroDePlano', () => {
  let controlador: HttpTestingController;
  let salvou: number;

  beforeEach(async () => {
    salvou = 0;

    await TestBed.configureTestingModule({
      imports: [CadastroDePlano],
      providers: [
        provideHttpClient(withInterceptors([interceptorDeErro])),
        provideHttpClientTesting(),
        { provide: ServicoDePermissoes, useValue: { pode: () => true } },
      ],
    }).compileComponents();

    controlador = TestBed.inject(HttpTestingController);
  });

  function elementoDe(fixture: ComponentFixture<CadastroDePlano>): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  async function novo(): Promise<ComponentFixture<CadastroDePlano>> {
    const fixture = TestBed.createComponent(CadastroDePlano);
    fixture.componentRef.setInput('idDaAba', 'planos-cadastro');
    fixture.componentRef.setInput('aoSalvar', () => (salvou += 1));
    await fixture.whenStable();
    controlador.expectOne('/operadoras/selecao').flush(ATIVAS);
    await aguardar(fixture, () => elementoDe(fixture).querySelector('form') !== null);
    return fixture;
  }

  async function edicao(
    plano: typeof EXISTENTE = EXISTENTE,
  ): Promise<ComponentFixture<CadastroDePlano>> {
    const fixture = TestBed.createComponent(CadastroDePlano);
    fixture.componentRef.setInput('idDaAba', 'planos-editar-5');
    fixture.componentRef.setInput('aoSalvar', () => (salvou += 1));
    fixture.componentRef.setInput('id', 5);
    await fixture.whenStable();
    controlador.expectOne('/operadoras/selecao').flush(ATIVAS);
    controlador.expectOne('/planos/5/editar').flush(plano);
    await aguardar(fixture, () => elementoDe(fixture).querySelector('form') !== null);
    return fixture;
  }

  function preencher(fixture: ComponentFixture<CadastroDePlano>, id: string, valor: string): void {
    const campo = elementoDe(fixture).querySelector(`#${id}`) as HTMLInputElement;
    campo.value = valor;
    campo.dispatchEvent(new Event('input'));
  }

  function escolher(fixture: ComponentFixture<CadastroDePlano>, valor: string): void {
    const combo = elementoDe(fixture).querySelector('#operadora') as HTMLSelectElement;
    combo.value = valor;
    combo.dispatchEvent(new Event('change'));
  }

  function radio(fixture: ComponentFixture<CadastroDePlano>, valor: string): HTMLInputElement {
    return elementoDe(fixture).querySelector(`#acomodacao-${valor}`) as HTMLInputElement;
  }

  function enviar(fixture: ComponentFixture<CadastroDePlano>): void {
    (elementoDe(fixture).querySelector('form') as HTMLFormElement).dispatchEvent(
      new Event('submit', { cancelable: true }),
    );
  }

  function opcoes(fixture: ComponentFixture<CadastroDePlano>): string[] {
    return [...elementoDe(fixture).querySelectorAll('#operadora option')].map(
      (opcao) => opcao.textContent?.trim() ?? '',
    );
  }

  it('o combo deve listar as operadoras ativas e começar sem seleção', async () => {
    const fixture = await novo();

    expect(opcoes(fixture)).toEqual(['Selecione', 'Amil', 'Unimed Nacional']);
    expect((elementoDe(fixture).querySelector('#operadora') as HTMLSelectElement).value).toBe('');
    expect((elementoDe(fixture).querySelector('#ativo') as HTMLInputElement).checked).toBe(true);
  });

  it('acomodação deve ter três botões radiais no mesmo grupo e sem nada marcado', async () => {
    const fixture = await novo();

    const legenda = elementoDe(fixture).querySelector('fieldset legend');
    expect(legenda?.textContent?.trim()).toBe('Acomodação');
    for (const valor of ['ENFERMARIA', 'APARTAMENTO', 'AMBULATORIAL']) {
      expect(radio(fixture, valor).type).toBe('radio');
      expect(radio(fixture, valor).name).toBe('acomodacao');
      expect(radio(fixture, valor).checked).toBe(false);
    }
    expect(
      elementoDe(fixture).querySelector('label[for="acomodacao-AMBULATORIAL"]')?.textContent,
    ).toContain('Ambulatorial');
    expect(
      elementoDe(fixture).querySelector('label[for="acomodacao-APARTAMENTO"]')?.textContent,
    ).toContain('Apartamento');
  });

  it('enviar vazio deve criticar operadora, nome e código e não chamar a API', async () => {
    const fixture = await novo();

    enviar(fixture);
    await fixture.whenStable();

    const elemento = elementoDe(fixture);
    expect(elemento.querySelector('#erro-operadora')?.textContent).toContain(
      'Selecione a operadora!',
    );
    expect(elemento.querySelector('#erro-nome')?.textContent).toContain('Informe o nome!');
    expect(elemento.querySelector('#erro-codigo-ans')?.textContent).toContain(
      'Informe o código na ANS!',
    );
    expect(elemento.querySelector('#erro-acomodacao')?.textContent).toContain(
      'Selecione a acomodação!',
    );
    controlador.expectNone('/planos');
  });

  it('novo válido deve criar com o id da operadora escolhida', async () => {
    const fixture = await novo();

    escolher(fixture, '2');
    preencher(fixture, 'nome', ' Essencial ');
    preencher(fixture, 'codigo-ans', '471234561');
    radio(fixture, 'APARTAMENTO').click();
    await fixture.whenStable();

    enviar(fixture);
    await fixture.whenStable();

    const requisicao = controlador.expectOne('/planos');
    expect(requisicao.request.method).toBe('POST');
    expect(requisicao.request.body).toEqual({
      acomodacao: 'APARTAMENTO',
      ativo: true,
      codigoAns: '471234561',
      nome: 'Essencial',
      operadoraId: 2,
    });
    requisicao.flush({ ...EXISTENTE, id: 9 });
    await aguardar(fixture, () => salvou === 1);

    expect(
      TestBed.inject(ServicoDeAvisos)
        .avisos()
        .map((aviso) => aviso.mensagem),
    ).toEqual(['Plano salvo com sucesso!']);
  });

  it('código na ANS com letras deve criticar', async () => {
    const fixture = await novo();

    escolher(fixture, '1');
    preencher(fixture, 'nome', 'Essencial');
    preencher(fixture, 'codigo-ans', '47A');
    radio(fixture, 'ENFERMARIA').click();
    await fixture.whenStable();

    enviar(fixture);
    await fixture.whenStable();

    expect(elementoDe(fixture).querySelector('[role="alert"]')?.textContent).toContain(
      'O código na ANS deve ter de 1 a 10 dígitos!',
    );
    controlador.expectNone('/planos');
  });

  it('edição deve carregar os dados com a operadora selecionada e salvar com PUT', async () => {
    const fixture = await edicao();

    const elemento = elementoDe(fixture);
    expect(elemento.textContent).toContain('Editar plano');
    expect((elemento.querySelector('#operadora') as HTMLSelectElement).value).toBe('2');
    expect((elemento.querySelector('#nome') as HTMLInputElement).value).toBe('Essencial');
    expect(radio(fixture, 'APARTAMENTO').checked).toBe(true);
    expect(radio(fixture, 'ENFERMARIA').checked).toBe(false);

    radio(fixture, 'ENFERMARIA').click();
    await fixture.whenStable();

    enviar(fixture);
    await fixture.whenStable();

    const requisicao = controlador.expectOne('/planos/5');
    expect(requisicao.request.method).toBe('PUT');
    expect(requisicao.request.body).toMatchObject({ acomodacao: 'ENFERMARIA', operadoraId: 2 });
    requisicao.flush(EXISTENTE);
    await aguardar(fixture, () => salvou === 1);
  });

  it('plano de operadora inativa deve mostrar a operadora atual marcada como inativa', async () => {
    const fixture = await edicao({ ...EXISTENTE, operadoraId: 7, operadoraNome: 'Bradesco' });

    expect(opcoes(fixture)).toEqual(['Selecione', 'Bradesco (inativa)', 'Amil', 'Unimed Nacional']);
    expect((elementoDe(fixture).querySelector('#operadora') as HTMLSelectElement).value).toBe('7');
  });

  it('erro do backend deve aparecer em alerta e manter a aba aberta', async () => {
    const fixture = await edicao();

    enviar(fixture);
    await fixture.whenStable();

    controlador.expectOne('/planos/5').flush(
      {
        caminho: '/api/planos/5',
        campos: [],
        erro: 'Regra de negócio',
        instante: '2026-12-09T08:30:00',
        mensagem: 'Já existe plano com este código na ANS!',
        status: 400,
      },
      { status: 400, statusText: 'Bad Request' },
    );
    await aguardar(fixture, () => elementoDe(fixture).querySelector('[role="alert"]') !== null);

    expect(elementoDe(fixture).querySelector('[role="alert"]')?.textContent).toContain(
      'Já existe plano com este código na ANS!',
    );
    expect(salvou).toBe(0);
  });
});
