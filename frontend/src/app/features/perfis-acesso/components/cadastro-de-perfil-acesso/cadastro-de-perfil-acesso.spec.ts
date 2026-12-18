import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServicoDeAvisos } from '../../../../core/avisos/servico-de-avisos';
import { interceptorDeErro } from '../../../../core/http/interceptor-de-erro';
import { Menu, Operacao } from '../../../../core/permissoes/permissao';
import { ServicoDePermissoes } from '../../../../core/permissoes/servico-de-permissoes';
import { CadastroDePerfilAcesso } from './cadastro-de-perfil-acesso';

const NADA = { alteracao: false, exclusao: false, inclusao: false, leitura: false };

const EXISTENTE = {
  ativo: true,
  id: 5,
  nome: 'Vendedor',
  permissoes: [
    { ...NADA, menu: 'BANCOS' },
    { ...NADA, menu: 'CLIENTES' },
    { ...NADA, menu: 'OPERADORAS' },
    { ...NADA, menu: 'PARAMETROS_GERAIS' },
    { ...NADA, menu: 'PERFIS_ACESSO' },
    { ...NADA, inclusao: true, leitura: true, menu: 'PLANOS' },
    { ...NADA, menu: 'TABELAS_COMISSAO' },
    { ...NADA, menu: 'TABELAS_PRECO' },
    { ...NADA, menu: 'USUARIOS' },
    { ...NADA, menu: 'VENDEDORES' },
  ],
};

const MENUS_EM_ORDEM = [
  'BANCOS',
  'CLIENTES',
  'OPERADORAS',
  'PARAMETROS_GERAIS',
  'PERFIS_ACESSO',
  'PLANOS',
  'TABELAS_COMISSAO',
  'TABELAS_PRECO',
  'USUARIOS',
  'VENDEDORES',
];

const TODAS = MENUS_EM_ORDEM.map(() => true);
const NENHUMA = MENUS_EM_ORDEM.map(() => false);

async function aguardar(
  fixture: ComponentFixture<CadastroDePerfilAcesso>,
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

describe('CadastroDePerfilAcesso', () => {
  let concedidas: string[];
  let controlador: HttpTestingController;
  let salvou: number;

  beforeEach(async () => {
    concedidas = ['PERFIS_ACESSO:ALTERACAO', 'PERFIS_ACESSO:INCLUSAO'];
    salvou = 0;

    await TestBed.configureTestingModule({
      imports: [CadastroDePerfilAcesso],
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

  function elementoDe(fixture: ComponentFixture<CadastroDePerfilAcesso>): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  async function novo(): Promise<ComponentFixture<CadastroDePerfilAcesso>> {
    const fixture = TestBed.createComponent(CadastroDePerfilAcesso);
    fixture.componentRef.setInput('idDaAba', 'perfis-acesso-cadastro');
    fixture.componentRef.setInput('aoSalvar', () => (salvou += 1));
    await fixture.whenStable();
    return fixture;
  }

  async function edicao(): Promise<ComponentFixture<CadastroDePerfilAcesso>> {
    const fixture = TestBed.createComponent(CadastroDePerfilAcesso);
    fixture.componentRef.setInput('idDaAba', 'perfis-acesso-editar-5');
    fixture.componentRef.setInput('aoSalvar', () => (salvou += 1));
    fixture.componentRef.setInput('id', 5);
    await fixture.whenStable();
    controlador.expectOne('/perfis-acesso/5/editar').flush(EXISTENTE);
    await aguardar(fixture, () => elementoDe(fixture).querySelector('form') !== null);
    return fixture;
  }

  function caixa(
    fixture: ComponentFixture<CadastroDePerfilAcesso>,
    menu: string,
    operacao: string,
  ): HTMLInputElement {
    return elementoDe(fixture).querySelector(`#permissao-${menu}-${operacao}`) as HTMLInputElement;
  }

  function preencherNome(fixture: ComponentFixture<CadastroDePerfilAcesso>, valor: string): void {
    const campo = elementoDe(fixture).querySelector('#nome') as HTMLInputElement;
    campo.value = valor;
    campo.dispatchEvent(new Event('input'));
  }

  function enviar(fixture: ComponentFixture<CadastroDePerfilAcesso>): void {
    (elementoDe(fixture).querySelector('form') as HTMLFormElement).dispatchEvent(
      new Event('submit', { cancelable: true }),
    );
  }

  it('a tabela deve ter uma linha por menu e as quatro colunas de permissão', async () => {
    const fixture = await novo();

    const elemento = elementoDe(fixture);
    const cabecalhos = [...elemento.querySelectorAll('thead th')].map((th) =>
      th.textContent?.trim(),
    );
    const menus = [...elemento.querySelectorAll('tbody th')].map((th) => th.textContent?.trim());

    expect(cabecalhos).toEqual(['Menu', 'Leitura', 'Inclusão', 'Alteração', 'Exclusão']);
    expect(menus).toEqual([
      'Bancos',
      'Clientes',
      'Operadoras',
      'Parâmetros gerais',
      'Perfis de acesso',
      'Planos',
      'Tabelas de comissão',
      'Tabelas de preço',
      'Usuários',
      'Vendedores',
    ]);
    expect(elemento.querySelectorAll('tbody input[type="checkbox"]')).toHaveLength(40);
    expect(caixa(fixture, 'PLANOS', 'leitura').getAttribute('aria-label')).toBe(
      'Leitura em Planos',
    );
    expect(caixa(fixture, 'PLANOS', 'leitura').checked).toBe(false);
    expect((elemento.querySelector('#ativo') as HTMLInputElement).checked).toBe(true);
  });

  function colunaToda(
    fixture: ComponentFixture<CadastroDePerfilAcesso>,
    operacao: string,
  ): HTMLInputElement {
    return elementoDe(fixture).querySelector(`#coluna-${operacao}`) as HTMLInputElement;
  }

  function marcadosNaColuna(
    fixture: ComponentFixture<CadastroDePerfilAcesso>,
    operacao: string,
  ): boolean[] {
    return MENUS_EM_ORDEM.map((menu) => caixa(fixture, menu, operacao).checked);
  }

  it('cada coluna deve ter um checkbox no cabeçalho com nome acessível', async () => {
    const fixture = await novo();

    expect(elementoDe(fixture).querySelectorAll('thead input[type="checkbox"]')).toHaveLength(4);
    expect(colunaToda(fixture, 'leitura').getAttribute('aria-label')).toBe(
      'Leitura em todos os menus',
    );
    expect(colunaToda(fixture, 'leitura').checked).toBe(false);
    expect(colunaToda(fixture, 'leitura').indeterminate).toBe(false);
  });

  it('marcar o cabeçalho deve marcar a coluna inteira e desmarcar deve desmarcar', async () => {
    const fixture = await novo();

    colunaToda(fixture, 'leitura').click();
    await fixture.whenStable();

    expect(marcadosNaColuna(fixture, 'leitura')).toEqual(TODAS);
    expect(marcadosNaColuna(fixture, 'inclusao')).toEqual(NENHUMA);
    expect(colunaToda(fixture, 'leitura').checked).toBe(true);

    colunaToda(fixture, 'leitura').click();
    await fixture.whenStable();

    expect(marcadosNaColuna(fixture, 'leitura')).toEqual(NENHUMA);
    expect(colunaToda(fixture, 'leitura').checked).toBe(false);
  });

  it('coluna misturada deve ficar meio marcada e o clique deve marcar todas', async () => {
    const fixture = await edicao();

    expect(colunaToda(fixture, 'leitura').indeterminate).toBe(true);
    expect(colunaToda(fixture, 'leitura').checked).toBe(false);

    colunaToda(fixture, 'leitura').click();
    await fixture.whenStable();

    expect(marcadosNaColuna(fixture, 'leitura')).toEqual(TODAS);
    expect(colunaToda(fixture, 'leitura').indeterminate).toBe(false);
  });

  it('marcar todas as linhas uma a uma deve marcar o cabeçalho', async () => {
    const fixture = await novo();

    for (const menu of MENUS_EM_ORDEM) {
      caixa(fixture, menu, 'exclusao').click();
    }
    await fixture.whenStable();

    expect(colunaToda(fixture, 'exclusao').checked).toBe(true);
    expect(colunaToda(fixture, 'exclusao').indeterminate).toBe(false);
  });

  it('o checkbox do cabeçalho deve ir no envio como as linhas', async () => {
    const fixture = await novo();

    preencherNome(fixture, 'Gestor');
    colunaToda(fixture, 'alteracao').click();
    await fixture.whenStable();

    enviar(fixture);
    await fixture.whenStable();

    const requisicao = controlador.expectOne('/perfis-acesso');
    const corpo = requisicao.request.body as { permissoes: { alteracao: boolean }[] };
    expect(corpo.permissoes.every((permissao) => permissao.alteracao)).toBe(true);
    requisicao.flush({ ativo: true, id: 6, nome: 'Gestor' });
    await aguardar(fixture, () => salvou === 1);
  });

  it('sem nome deve criticar e não chamar a API', async () => {
    const fixture = await novo();

    enviar(fixture);
    await fixture.whenStable();

    expect(elementoDe(fixture).querySelector('#erro-nome')?.textContent).toContain(
      'Informe o nome!',
    );
    controlador.expectNone('/perfis-acesso');
  });

  it('novo deve mandar cada menu com os checkboxes marcados', async () => {
    const fixture = await novo();

    preencherNome(fixture, ' Vendedor ');
    caixa(fixture, 'PLANOS', 'leitura').click();
    caixa(fixture, 'PLANOS', 'inclusao').click();
    caixa(fixture, 'USUARIOS', 'exclusao').click();
    await fixture.whenStable();

    enviar(fixture);
    await fixture.whenStable();

    const requisicao = controlador.expectOne('/perfis-acesso');
    expect(requisicao.request.method).toBe('POST');
    expect(requisicao.request.body).toEqual({
      ativo: true,
      nome: 'Vendedor',
      permissoes: [
        { ...NADA, menu: 'BANCOS' },
        { ...NADA, menu: 'CLIENTES' },
        { ...NADA, menu: 'OPERADORAS' },
        { ...NADA, menu: 'PARAMETROS_GERAIS' },
        { ...NADA, menu: 'PERFIS_ACESSO' },
        { ...NADA, inclusao: true, leitura: true, menu: 'PLANOS' },
        { ...NADA, menu: 'TABELAS_COMISSAO' },
        { ...NADA, menu: 'TABELAS_PRECO' },
        { ...NADA, exclusao: true, menu: 'USUARIOS' },
        { ...NADA, menu: 'VENDEDORES' },
      ],
    });
    requisicao.flush({ ativo: true, id: 5, nome: 'Vendedor' });
    await aguardar(fixture, () => salvou === 1);

    expect(
      TestBed.inject(ServicoDeAvisos)
        .avisos()
        .map((aviso) => aviso.mensagem),
    ).toEqual(['Perfil de acesso salvo com sucesso!']);
  });

  it('edição deve marcar os checkboxes salvos e desmarcar deve ir no PUT', async () => {
    const fixture = await edicao();

    expect(elementoDe(fixture).textContent).toContain('Editar perfil de acesso');
    expect(caixa(fixture, 'PLANOS', 'leitura').checked).toBe(true);
    expect(caixa(fixture, 'PLANOS', 'inclusao').checked).toBe(true);
    expect(caixa(fixture, 'PLANOS', 'alteracao').checked).toBe(false);

    caixa(fixture, 'PLANOS', 'inclusao').click();
    await fixture.whenStable();

    enviar(fixture);
    await fixture.whenStable();

    const requisicao = controlador.expectOne('/perfis-acesso/5');
    expect(requisicao.request.method).toBe('PUT');
    const corpo = requisicao.request.body as { permissoes: { menu: string; inclusao: boolean }[] };
    expect(corpo.permissoes.find((permissao) => permissao.menu === 'PLANOS')?.inclusao).toBe(false);
    requisicao.flush({ ativo: true, id: 5, nome: 'Vendedor' });
    await aguardar(fixture, () => salvou === 1);
  });

  it('só leitura deve abrir travado e com Fechar', async () => {
    concedidas = ['PERFIS_ACESSO:LEITURA'];
    const fixture = await edicao();

    const elemento = elementoDe(fixture);
    const botoes = [...elemento.querySelectorAll('button')].map((botao) =>
      botao.textContent?.trim(),
    );
    expect(elemento.textContent).toContain('Visualizar perfil de acesso');
    expect((elemento.querySelector('fieldset') as HTMLFieldSetElement).disabled).toBe(true);
    expect(botoes).toEqual(['Fechar']);
  });

  it('erro do backend deve aparecer em alerta', async () => {
    const fixture = await edicao();

    enviar(fixture);
    await fixture.whenStable();

    controlador.expectOne('/perfis-acesso/5').flush(
      {
        caminho: '/api/perfis-acesso/5',
        campos: [],
        erro: 'Regra de negócio',
        instante: '2026-12-10T08:30:00',
        mensagem: 'Já existe perfil de acesso com este nome!',
        status: 400,
      },
      { status: 400, statusText: 'Bad Request' },
    );
    await aguardar(fixture, () => elementoDe(fixture).querySelector('[role="alert"]') !== null);

    expect(elementoDe(fixture).querySelector('[role="alert"]')?.textContent).toContain(
      'Já existe perfil de acesso com este nome!',
    );
    expect(salvou).toBe(0);
  });
});
