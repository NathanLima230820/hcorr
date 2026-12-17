import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServicoDeAvisos } from '../../../../core/avisos/servico-de-avisos';
import { interceptorDeErro } from '../../../../core/http/interceptor-de-erro';
import { Menu, Operacao } from '../../../../core/permissoes/permissao';
import { ServicoDePermissoes } from '../../../../core/permissoes/servico-de-permissoes';
import { CadastroDeBanco } from './cadastro-de-banco';

async function aguardar(
  fixture: ComponentFixture<CadastroDeBanco>,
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

describe('CadastroDeBanco', () => {
  let concedidas: string[];
  let controlador: HttpTestingController;
  let salvou: number;

  beforeEach(async () => {
    concedidas = ['BANCOS:ALTERACAO', 'BANCOS:INCLUSAO'];
    salvou = 0;

    await TestBed.configureTestingModule({
      imports: [CadastroDeBanco],
      providers: [
        provideHttpClient(withInterceptors([interceptorDeErro])),
        provideHttpClientTesting(),
        {
          provide: ServicoDePermissoes,
          useValue: {
            pode: (menu: Menu, operacao: Operacao) => concedidas.includes(`${menu}:${operacao}`),
          },
        },
      ],
    }).compileComponents();

    controlador = TestBed.inject(HttpTestingController);
  });

  function elementoDe(fixture: ComponentFixture<CadastroDeBanco>): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  async function montar(id?: number): Promise<ComponentFixture<CadastroDeBanco>> {
    const fixture = TestBed.createComponent(CadastroDeBanco);
    fixture.componentRef.setInput('idDaAba', id ? `bancos-editar-${id}` : 'bancos-cadastro');
    fixture.componentRef.setInput('aoSalvar', () => (salvou += 1));
    if (id) {
      fixture.componentRef.setInput('id', id);
    }
    await fixture.whenStable();
    if (id) {
      controlador
        .expectOne(`/bancos/${id}/editar`)
        .flush({ ativo: true, codigo: '341', id, nome: 'Itaú' });
      await aguardar(fixture, () => elementoDe(fixture).querySelector('form') !== null);
    }
    return fixture;
  }

  async function digitar(
    fixture: ComponentFixture<CadastroDeBanco>,
    id: string,
    valor: string,
  ): Promise<void> {
    const campo = elementoDe(fixture).querySelector(`#${id}`) as HTMLInputElement;
    campo.value = valor;
    campo.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  async function enviar(fixture: ComponentFixture<CadastroDeBanco>): Promise<void> {
    (elementoDe(fixture).querySelector('form') as HTMLFormElement).dispatchEvent(
      new Event('submit', { cancelable: true }),
    );
    await fixture.whenStable();
  }

  it('código com letra deve ser criticado sem chamar a API', async () => {
    const fixture = await montar();
    await digitar(fixture, 'codigo', '3A1');
    await digitar(fixture, 'nome', 'Itaú');

    await enviar(fixture);

    expect(elementoDe(fixture).querySelector('[role="alert"]')?.textContent).toContain(
      'O código do banco deve ter 3 dígitos!',
    );
    controlador.expectNone('/bancos');
  });

  it('salvar novo deve mandar os dados e avisar', async () => {
    const fixture = await montar();
    await digitar(fixture, 'codigo', '341');
    await digitar(fixture, 'nome', ' Itaú ');

    await enviar(fixture);

    const requisicao = controlador.expectOne('/bancos');
    expect(requisicao.request.method).toBe('POST');
    expect(requisicao.request.body).toEqual({ ativo: true, codigo: '341', nome: 'Itaú' });
    requisicao.flush({ ativo: true, codigo: '341', id: 2, nome: 'Itaú' });
    await aguardar(fixture, () => salvou === 1);

    expect(
      TestBed.inject(ServicoDeAvisos)
        .avisos()
        .map((aviso) => aviso.mensagem),
    ).toEqual(['Banco salvo com sucesso!']);
  });

  it('edição deve carregar o banco e salvar com PUT', async () => {
    const fixture = await montar(2);

    expect(elementoDe(fixture).textContent).toContain('Editar banco');
    expect((elementoDe(fixture).querySelector('#codigo') as HTMLInputElement).value).toBe('341');

    await enviar(fixture);

    const requisicao = controlador.expectOne('/bancos/2');
    expect(requisicao.request.method).toBe('PUT');
    requisicao.flush({ ativo: true, codigo: '341', id: 2, nome: 'Itaú' });
    await aguardar(fixture, () => salvou === 1);
  });

  it('só leitura deve abrir travado e com Fechar', async () => {
    concedidas = ['BANCOS:LEITURA'];
    const fixture = await montar(2);

    const elemento = elementoDe(fixture);
    expect(elemento.textContent).toContain('Visualizar banco');
    expect((elemento.querySelector('fieldset') as HTMLFieldSetElement).disabled).toBe(true);
    expect(
      [...elemento.querySelectorAll('button')].map((botao) => botao.textContent?.trim()),
    ).toEqual(['Fechar']);
  });
});
