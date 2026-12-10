import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServicoDeAvisos } from '../../../../core/avisos/servico-de-avisos';
import { interceptorDeErro } from '../../../../core/http/interceptor-de-erro';
import { Menu, Operacao } from '../../../../core/permissoes/permissao';
import { ServicoDePermissoes } from '../../../../core/permissoes/servico-de-permissoes';
import { CadastroDeOperadora } from './cadastro-de-operadora';

const EXISTENTE = {
  ativo: true,
  cnpj: '11222333000181',
  codigoAns: '301000',
  id: 7,
  nome: 'Unimed Nacional',
};

async function aguardar(
  fixture: ComponentFixture<CadastroDeOperadora>,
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

describe('CadastroDeOperadora', () => {
  let concedidas: string[];
  let controlador: HttpTestingController;
  let salvou: number;

  beforeEach(async () => {
    concedidas = ['OPERADORAS:ALTERACAO', 'OPERADORAS:INCLUSAO'];
    salvou = 0;

    await TestBed.configureTestingModule({
      imports: [CadastroDeOperadora],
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

  async function novo(): Promise<ComponentFixture<CadastroDeOperadora>> {
    const fixture = TestBed.createComponent(CadastroDeOperadora);
    fixture.componentRef.setInput('idDaAba', 'operadoras-cadastro');
    fixture.componentRef.setInput('aoSalvar', () => (salvou += 1));
    await fixture.whenStable();
    return fixture;
  }

  async function edicao(): Promise<ComponentFixture<CadastroDeOperadora>> {
    const fixture = TestBed.createComponent(CadastroDeOperadora);
    fixture.componentRef.setInput('idDaAba', 'operadoras-editar-7');
    fixture.componentRef.setInput('aoSalvar', () => (salvou += 1));
    fixture.componentRef.setInput('id', 7);
    await fixture.whenStable();
    controlador.expectOne('/operadoras/7/editar').flush(EXISTENTE);
    await fixture.whenStable();
    return fixture;
  }

  function elementoDe(fixture: ComponentFixture<CadastroDeOperadora>): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  function preencher(
    fixture: ComponentFixture<CadastroDeOperadora>,
    id: string,
    valor: string,
  ): void {
    const campo = elementoDe(fixture).querySelector(`#${id}`) as HTMLInputElement;
    campo.value = valor;
    campo.dispatchEvent(new Event('input'));
  }

  function enviar(fixture: ComponentFixture<CadastroDeOperadora>): void {
    (elementoDe(fixture).querySelector('form') as HTMLFormElement).dispatchEvent(
      new Event('submit', { cancelable: true }),
    );
  }

  it('nova operadora deve nascer ativa', async () => {
    const fixture = await novo();

    expect(elementoDe(fixture).textContent).toContain('Nova operadora');
    expect((elementoDe(fixture).querySelector('#ativo') as HTMLInputElement).checked).toBe(true);
  });

  it('enviar vazio deve criticar os campos e não chamar a API', async () => {
    const fixture = await novo();

    enviar(fixture);
    await fixture.whenStable();

    const elemento = elementoDe(fixture);
    expect(elemento.querySelector('#erro-nome')?.textContent).toContain('Informe o nome!');
    expect(elemento.querySelector('#erro-cnpj')?.textContent).toContain('Informe o CNPJ!');
    expect(elemento.querySelector('#erro-codigo-ans')?.textContent).toContain(
      'Informe o código na ANS!',
    );
    controlador.expectNone('/operadoras');
  });

  it('o CNPJ deve ganhar a máscara enquanto digita', async () => {
    const fixture = await novo();

    preencher(fixture, 'cnpj', '112223330');
    await fixture.whenStable();

    const campo = elementoDe(fixture).querySelector('#cnpj') as HTMLInputElement;
    expect(campo.value).toBe('11.222.333/0');

    preencher(fixture, 'cnpj', '11222333000181a');
    await fixture.whenStable();

    expect(campo.value).toBe('11.222.333/0001-81');
  });

  it('CNPJ incompleto deve criticar', async () => {
    const fixture = await novo();

    preencher(fixture, 'nome', 'Unimed');
    preencher(fixture, 'cnpj', '11.222.333');
    preencher(fixture, 'codigo-ans', '301000');
    await fixture.whenStable();

    enviar(fixture);
    await fixture.whenStable();

    expect(elementoDe(fixture).querySelector('[role="alert"]')?.textContent).toContain(
      'O CNPJ deve ter 14 dígitos!',
    );
    controlador.expectNone('/operadoras');
  });

  it('código na ANS com letras deve criticar', async () => {
    const fixture = await novo();

    preencher(fixture, 'nome', 'Unimed');
    preencher(fixture, 'cnpj', '11222333000181');
    preencher(fixture, 'codigo-ans', '30A000');
    await fixture.whenStable();

    enviar(fixture);
    await fixture.whenStable();

    expect(elementoDe(fixture).querySelector('[role="alert"]')?.textContent).toContain(
      'O código na ANS deve ter de 1 a 10 dígitos!',
    );
    controlador.expectNone('/operadoras');
  });

  it('nova válida deve criar com o CNPJ só com dígitos e avisar a listagem', async () => {
    const fixture = await novo();

    preencher(fixture, 'nome', ' Unimed Nacional ');
    preencher(fixture, 'cnpj', '11.222.333/0001-81');
    preencher(fixture, 'codigo-ans', ' 301000 ');
    await fixture.whenStable();

    enviar(fixture);
    await fixture.whenStable();

    const requisicao = controlador.expectOne('/operadoras');
    expect(requisicao.request.method).toBe('POST');
    expect(requisicao.request.body).toEqual({
      ativo: true,
      cnpj: '11222333000181',
      codigoAns: '301000',
      nome: 'Unimed Nacional',
    });
    requisicao.flush(EXISTENTE);
    await aguardar(fixture, () => salvou === 1);

    expect(
      TestBed.inject(ServicoDeAvisos)
        .avisos()
        .map((aviso) => aviso.mensagem),
    ).toEqual(['Operadora salva com sucesso!']);
  });

  it('edição deve carregar os dados e salvar com PUT', async () => {
    const fixture = await edicao();

    const elemento = elementoDe(fixture);
    expect(elemento.textContent).toContain('Editar operadora');
    expect((elemento.querySelector('#nome') as HTMLInputElement).value).toBe('Unimed Nacional');
    expect((elemento.querySelector('#cnpj') as HTMLInputElement).value).toBe('11.222.333/0001-81');
    expect((elemento.querySelector('#codigo-ans') as HTMLInputElement).value).toBe('301000');

    preencher(fixture, 'nome', 'Unimed Brasil');
    await fixture.whenStable();

    enviar(fixture);
    await fixture.whenStable();

    const requisicao = controlador.expectOne('/operadoras/7');
    expect(requisicao.request.method).toBe('PUT');
    expect(requisicao.request.body).toMatchObject({ nome: 'Unimed Brasil' });
    requisicao.flush(EXISTENTE);
    await aguardar(fixture, () => salvou === 1);
  });

  it('edição só com leitura deve abrir travada, só com Fechar e sem salvar', async () => {
    concedidas = ['OPERADORAS:LEITURA'];
    const fixture = await edicao();

    const elemento = elementoDe(fixture);
    const botoes = [...elemento.querySelectorAll('button')].map((botao) =>
      botao.textContent?.trim(),
    );
    expect(elemento.textContent).toContain('Visualizar operadora');
    expect((elemento.querySelector('fieldset') as HTMLFieldSetElement).disabled).toBe(true);
    expect((elemento.querySelector('#cnpj') as HTMLInputElement).value).toBe('11.222.333/0001-81');
    expect(botoes).toEqual(['Fechar']);

    enviar(fixture);
    await fixture.whenStable();

    controlador.expectNone('/operadoras/7');
  });

  it('erro do backend deve aparecer em alerta e manter a aba aberta', async () => {
    const fixture = await edicao();

    enviar(fixture);
    await fixture.whenStable();

    controlador.expectOne('/operadoras/7').flush(
      {
        caminho: '/api/operadoras/7',
        campos: [],
        erro: 'Regra de negócio',
        instante: '2026-12-09T08:30:00',
        mensagem: 'Já existe operadora com este CNPJ!',
        status: 400,
      },
      { status: 400, statusText: 'Bad Request' },
    );
    await aguardar(fixture, () => elementoDe(fixture).querySelector('[role="alert"]') !== null);

    expect(elementoDe(fixture).querySelector('[role="alert"]')?.textContent).toContain(
      'Já existe operadora com este CNPJ!',
    );
    expect(salvou).toBe(0);
  });
});
