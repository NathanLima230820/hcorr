import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServicoDeAvisos } from '../../core/avisos/servico-de-avisos';
import { interceptorDeErro } from '../../core/http/interceptor-de-erro';
import { Menu, Operacao } from '../../core/permissoes/permissao';
import { ServicoDePermissoes } from '../../core/permissoes/servico-de-permissoes';
import { ParametrosGerais } from './parametros-gerais';

async function aguardar(
  fixture: ComponentFixture<ParametrosGerais>,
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

describe('ParametrosGerais', () => {
  let concedidas: string[];
  let controlador: HttpTestingController;

  beforeEach(async () => {
    concedidas = ['PARAMETROS_GERAIS:ALTERACAO'];

    await TestBed.configureTestingModule({
      imports: [ParametrosGerais],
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

  function elementoDe(fixture: ComponentFixture<ParametrosGerais>): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  async function abrir(definida: boolean): Promise<ComponentFixture<ParametrosGerais>> {
    const fixture = TestBed.createComponent(ParametrosGerais);
    await fixture.whenStable();
    controlador
      .expectOne('/parametros-gerais/editar')
      .flush({ senhaPadraoVendedorDefinida: definida });
    await aguardar(fixture, () => elementoDe(fixture).querySelector('form') !== null);
    return fixture;
  }

  async function digitar(
    fixture: ComponentFixture<ParametrosGerais>,
    id: string,
    valor: string,
  ): Promise<void> {
    const campo = elementoDe(fixture).querySelector(`#${id}`) as HTMLInputElement;
    campo.value = valor;
    campo.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  async function enviar(fixture: ComponentFixture<ParametrosGerais>): Promise<void> {
    (elementoDe(fixture).querySelector('form') as HTMLFormElement).dispatchEvent(
      new Event('submit', { cancelable: true }),
    );
    await fixture.whenStable();
  }

  function alerta(fixture: ComponentFixture<ParametrosGerais>): string {
    return elementoDe(fixture).querySelector('[role="alert"]')?.textContent ?? '';
  }

  it('deve avisar quando a senha padrão ainda não foi definida', async () => {
    const fixture = await abrir(false);

    expect(elementoDe(fixture).textContent).toContain('Nenhuma senha padrão definida ainda.');
    expect(elementoDe(fixture).querySelector('label[for="senha-padrao"]')?.textContent).toContain(
      'Senha padrão',
    );
  });

  it('salvar sem senha, curta ou sem confirmar deve criticar sem chamar a API', async () => {
    const fixture = await abrir(true);

    await enviar(fixture);
    expect(alerta(fixture)).toContain('Informe a nova senha padrão!');

    await digitar(fixture, 'senha-padrao', '123');
    await enviar(fixture);
    expect(alerta(fixture)).toContain('A senha padrão deve ter de 6 a 60 caracteres!');

    await digitar(fixture, 'senha-padrao', 'padrao123');
    await digitar(fixture, 'confirmacao', 'outra123');
    await enviar(fixture);
    expect(alerta(fixture)).toContain('A confirmação não confere com a senha padrão!');

    controlador.expectNone((pedido) => pedido.method === 'PUT');
  });

  it('salvar deve mandar a senha, limpar os campos e avisar', async () => {
    const fixture = await abrir(false);
    await digitar(fixture, 'senha-padrao', 'padrao123');
    await digitar(fixture, 'confirmacao', 'padrao123');

    await enviar(fixture);

    const requisicao = controlador.expectOne('/parametros-gerais');
    expect(requisicao.request.method).toBe('PUT');
    expect(requisicao.request.body).toEqual({ senhaPadraoVendedor: 'padrao123' });
    requisicao.flush({ id: 1, senhaPadraoVendedorDefinida: true });
    await aguardar(fixture, () =>
      (elementoDe(fixture).textContent ?? '').includes('A senha padrão já está definida.'),
    );

    expect((elementoDe(fixture).querySelector('#senha-padrao') as HTMLInputElement).value).toBe('');
    expect(
      TestBed.inject(ServicoDeAvisos)
        .avisos()
        .map((aviso) => aviso.mensagem),
    ).toEqual(['Parâmetros gerais salvos com sucesso!']);
  });

  it('só leitura deve travar os campos e esconder o Salvar', async () => {
    concedidas = ['PARAMETROS_GERAIS:LEITURA'];
    const fixture = await abrir(true);

    expect((elementoDe(fixture).querySelector('fieldset') as HTMLFieldSetElement).disabled).toBe(
      true,
    );
    expect(elementoDe(fixture).querySelector('button[type="submit"]')).toBeNull();
  });
});
