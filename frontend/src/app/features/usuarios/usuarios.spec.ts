import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServicoDeAvisos } from '../../core/avisos/servico-de-avisos';
import { interceptorDeErro } from '../../core/http/interceptor-de-erro';
import { Menu, Operacao } from '../../core/permissoes/permissao';
import { ServicoDePermissoes } from '../../core/permissoes/servico-de-permissoes';
import { Usuarios } from './usuarios';

const MARIANA = {
  ativo: true,
  cpf: '52998224725',
  id: 2,
  login: 'mariana',
  nome: 'Mariana Souza',
  perfilAcessoNome: 'Vendedor',
};
const NATHAN = {
  ativo: false,
  cpf: null,
  id: 3,
  login: 'nathan',
  nome: 'Nathan Lima',
  perfilAcessoNome: 'Atendente',
};

const TODAS = [
  'USUARIOS:ACESSO',
  'USUARIOS:ALTERACAO',
  'USUARIOS:EXCLUSAO',
  'USUARIOS:INCLUSAO',
  'USUARIOS:LEITURA',
];

function pagina(conteudo: unknown[], ultima = true, total = conteudo.length) {
  return { conteudo, pagina: 0, tamanho: 100, total, ultima };
}

describe('Usuarios', () => {
  let concedidas: string[];
  let controlador: HttpTestingController;

  beforeEach(async () => {
    concedidas = TODAS;

    await TestBed.configureTestingModule({
      imports: [Usuarios],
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

  function listagem() {
    return controlador.expectOne((pedido) => pedido.url === '/usuarios' && pedido.method === 'GET');
  }

  async function montar(): Promise<ComponentFixture<Usuarios>> {
    const fixture = TestBed.createComponent(Usuarios);
    await fixture.whenStable();
    listagem().flush(pagina([MARIANA, NATHAN]));
    await fixture.whenStable();
    return fixture;
  }

  function elementoDe(fixture: ComponentFixture<Usuarios>): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  function botaoDaTela(fixture: ComponentFixture<Usuarios>, texto: string): HTMLButtonElement {
    return [...elementoDe(fixture).querySelectorAll('button')].find(
      (item) => item.textContent?.trim() === texto && !item.closest('[role="dialog"]'),
    ) as HTMLButtonElement;
  }

  function botaoDoDialogo(fixture: ComponentFixture<Usuarios>, texto: string): HTMLButtonElement {
    const dialogo = elementoDe(fixture).querySelector('[role="dialog"]');
    return [...(dialogo?.querySelectorAll('button') ?? [])].find(
      (item) => item.textContent?.trim() === texto,
    ) as HTMLButtonElement;
  }

  function abrirExclusao(fixture: ComponentFixture<Usuarios>): void {
    (
      elementoDe(fixture).querySelector(
        'button[aria-label="Excluir Mariana Souza"]',
      ) as HTMLButtonElement
    ).click();
  }

  it('deve abrir filtrando apenas os ativos', async () => {
    const fixture = TestBed.createComponent(Usuarios);
    await fixture.whenStable();

    const requisicao = listagem();
    expect(requisicao.request.params.get('apenasAtivos')).toBe('true');
    requisicao.flush(pagina([MARIANA]));
    await fixture.whenStable();

    expect((elementoDe(fixture).querySelector('#apenas-ativos') as HTMLInputElement).checked).toBe(
      true,
    );
  });

  it('não deve ter título na tela nem botão de pesquisar', async () => {
    const fixture = await montar();

    const elemento = elementoDe(fixture);
    expect(elemento.querySelector('h1, h2, h3')).toBeNull();
    expect(botaoDaTela(fixture, 'Pesquisar')).toBeUndefined();
  });

  it('o cabeçalho deve ter Novo, busca, apenas ativos e Atualizar nessa ordem', async () => {
    const fixture = await montar();

    const cabecalho = elementoDe(fixture).querySelector('div.bg-superficie') as HTMLElement;
    const controles = [...cabecalho.querySelectorAll('button, input')].map((item) =>
      item instanceof HTMLButtonElement ? item.textContent?.trim() : item.id,
    );
    expect(controles).toEqual(['Novo', 'busca', 'apenas-ativos', 'Atualizar']);
  });

  it('deve mostrar os dados na grid com o CPF formatado', async () => {
    const fixture = await montar();

    const elemento = elementoDe(fixture);
    expect(elemento.querySelectorAll('tbody tr')).toHaveLength(2);
    expect(elemento.textContent).toContain('Mariana Souza');
    expect(elemento.textContent).toContain('529.982.247-25');
  });

  it('ativo deve sair como ícone com nome acessível, não como texto', async () => {
    const fixture = await montar();

    const corpo = elementoDe(fixture).querySelector('tbody') as HTMLElement;
    expect(corpo.querySelector('[role="img"][aria-label="Sim"]')).toBeTruthy();
    expect(corpo.querySelector('[role="img"][aria-label="Não"]')).toBeTruthy();
    expect(corpo.textContent).not.toContain('Sim');
  });

  it('as ações devem ser duas colunas com cabeçalhos separados', async () => {
    const fixture = await montar();

    const cabecalhos = [...elementoDe(fixture).querySelectorAll('th')].map((th) =>
      th.textContent?.trim(),
    );
    expect(cabecalhos).toEqual(['Editar', 'Excluir', 'Nome', 'Login', 'CPF', 'Perfil', 'Ativo']);
    expect(elementoDe(fixture).textContent).toContain('Vendedor');
  });

  it('só leitura deve esconder Novo e Excluir e trocar Editar por Visualizar', async () => {
    concedidas = ['USUARIOS:ACESSO', 'USUARIOS:LEITURA'];
    const fixture = await montar();

    const elemento = elementoDe(fixture);
    const cabecalhos = [...elemento.querySelectorAll('th')].map((th) => th.textContent?.trim());
    expect(cabecalhos[0]).toBe('Visualizar');
    expect(cabecalhos).not.toContain('Excluir');
    expect(botaoDaTela(fixture, 'Novo')).toBeUndefined();
    expect(elemento.querySelector('button[aria-label="Visualizar Mariana Souza"]')).toBeTruthy();
  });

  it('só exclusão deve mostrar Excluir sem Editar nem Novo', async () => {
    concedidas = ['USUARIOS:ACESSO', 'USUARIOS:EXCLUSAO'];
    const fixture = await montar();

    const cabecalhos = [...elementoDe(fixture).querySelectorAll('th')].map((th) =>
      th.textContent?.trim(),
    );
    expect(cabecalhos.slice(0, 2)).toEqual(['Excluir', 'Nome']);
    expect(botaoDaTela(fixture, 'Novo')).toBeUndefined();
  });

  it('só inclusão deve mostrar Novo e nenhuma ação na grid', async () => {
    concedidas = ['USUARIOS:ACESSO', 'USUARIOS:INCLUSAO'];
    const fixture = await montar();

    const cabecalhos = [...elementoDe(fixture).querySelectorAll('th')].map((th) =>
      th.textContent?.trim(),
    );
    expect(cabecalhos[0]).toBe('Nome');
    expect(botaoDaTela(fixture, 'Novo')).toBeTruthy();
  });

  it('Enter no campo de busca deve pesquisar', async () => {
    const fixture = await montar();

    const campo = elementoDe(fixture).querySelector('#busca') as HTMLInputElement;
    campo.value = 'mariana';
    campo.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    campo.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key: 'Enter' }));
    await fixture.whenStable();

    const requisicao = listagem();
    expect(requisicao.request.params.get('termo')).toBe('mariana');
    expect(requisicao.request.params.get('page')).toBe('0');
    requisicao.flush(pagina([MARIANA]));
    await fixture.whenStable();

    expect(elementoDe(fixture).querySelectorAll('tbody tr')).toHaveLength(1);
  });

  it('desmarcar apenas ativos deve refazer a busca sem o filtro', async () => {
    const fixture = await montar();

    (elementoDe(fixture).querySelector('#apenas-ativos') as HTMLInputElement).click();
    await fixture.whenStable();

    const requisicao = listagem();
    expect(requisicao.request.params.get('apenasAtivos')).toBe('false');
    requisicao.flush(pagina([MARIANA, NATHAN]));
    await fixture.whenStable();
  });

  it('Atualizar deve recomeçar a listagem', async () => {
    const fixture = await montar();

    botaoDaTela(fixture, 'Atualizar').click();
    await fixture.whenStable();

    const requisicao = listagem();
    expect(requisicao.request.params.get('page')).toBe('0');
    requisicao.flush(pagina([MARIANA]));
    await fixture.whenStable();
  });

  it('carregar mais deve acumular a página seguinte sem perder a primeira', async () => {
    const fixture = TestBed.createComponent(Usuarios);
    await fixture.whenStable();
    listagem().flush(pagina([MARIANA], false, 2));
    await fixture.whenStable();

    botaoDaTela(fixture, 'Carregar mais').click();
    await fixture.whenStable();

    const requisicao = listagem();
    expect(requisicao.request.params.get('page')).toBe('1');
    requisicao.flush(pagina([NATHAN], true, 2));
    await fixture.whenStable();

    const elemento = elementoDe(fixture);
    expect(elemento.querySelectorAll('tbody tr')).toHaveLength(2);
    expect(elemento.textContent).toContain('2 de 2');
  });

  it('excluir deve pedir confirmação antes de chamar a API', async () => {
    const fixture = await montar();

    abrirExclusao(fixture);
    await fixture.whenStable();

    expect(elementoDe(fixture).querySelector('[role="dialog"]')?.textContent).toContain(
      'Excluir o usuário Mariana Souza?',
    );
    controlador.expectNone('/usuarios/2');
  });

  it('cancelar a confirmação não deve excluir nada', async () => {
    const fixture = await montar();

    abrirExclusao(fixture);
    await fixture.whenStable();

    botaoDoDialogo(fixture, 'Cancelar').click();
    await fixture.whenStable();

    expect(elementoDe(fixture).querySelector('[role="dialog"]')).toBeNull();
    controlador.expectNone('/usuarios/2');
  });

  it('confirmar deve excluir e recarregar a listagem', async () => {
    const fixture = await montar();

    abrirExclusao(fixture);
    await fixture.whenStable();

    botaoDoDialogo(fixture, 'Excluir').click();
    await fixture.whenStable();

    const exclusao = controlador.expectOne('/usuarios/2');
    expect(exclusao.request.method).toBe('DELETE');
    exclusao.flush(null);
    await fixture.whenStable();

    expect(
      TestBed.inject(ServicoDeAvisos)
        .avisos()
        .map((aviso) => aviso.mensagem),
    ).toEqual(['Usuário excluído com sucesso!']);
    listagem().flush(pagina([NATHAN]));
    await fixture.whenStable();

    const elemento = elementoDe(fixture);
    expect(elemento.querySelectorAll('tbody tr')).toHaveLength(1);
    expect(elemento.querySelector('[role="dialog"]')).toBeNull();
  });

  it('erro na exclusão deve aparecer em alerta e fechar o diálogo', async () => {
    const fixture = await montar();

    abrirExclusao(fixture);
    await fixture.whenStable();

    botaoDoDialogo(fixture, 'Excluir').click();
    await fixture.whenStable();

    controlador.expectOne('/usuarios/2').flush(
      {
        caminho: '/api/usuarios/2',
        campos: [],
        erro: 'Regra de negócio',
        instante: '2026-12-03T08:30:00',
        mensagem: 'Você não pode excluir o seu próprio usuário!',
        status: 400,
      },
      { status: 400, statusText: 'Bad Request' },
    );
    await fixture.whenStable();

    expect(elementoDe(fixture).querySelector('[role="alert"]')?.textContent).toContain(
      'Você não pode excluir o seu próprio usuário!',
    );
  });

  it('erro da API deve aparecer em um alerta com a mensagem do backend', async () => {
    const fixture = TestBed.createComponent(Usuarios);
    await fixture.whenStable();

    listagem().flush(
      {
        caminho: '/api/usuarios',
        campos: [],
        erro: 'Erro interno',
        instante: '2026-12-03T08:30:00',
        mensagem: 'Ocorreu um erro inesperado. Tente novamente!',
        status: 500,
      },
      { status: 500, statusText: 'Internal Server Error' },
    );
    await fixture.whenStable();

    expect(elementoDe(fixture).querySelector('[role="alert"]')?.textContent).toContain(
      'Ocorreu um erro inesperado. Tente novamente!',
    );
  });
});
