import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServicoDeAvisos } from '../../core/avisos/servico-de-avisos';
import { interceptorDeErro } from '../../core/http/interceptor-de-erro';
import { ServicoDePermissoes } from '../../core/permissoes/servico-de-permissoes';
import { Operadoras } from './operadoras';

const AMIL = { ativo: false, cnpj: '19131243000197', codigoAns: '326305', id: 3, nome: 'Amil' };
const UNIMED = {
  ativo: true,
  cnpj: '11222333000181',
  codigoAns: '301000',
  id: 2,
  nome: 'Unimed Nacional',
};

function pagina(conteudo: unknown[], ultima = true, total = conteudo.length) {
  return { conteudo, pagina: 0, tamanho: 100, total, ultima };
}

describe('Operadoras', () => {
  let controlador: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Operadoras],
      providers: [
        provideHttpClient(withInterceptors([interceptorDeErro])),
        provideHttpClientTesting(),
        { provide: ServicoDePermissoes, useValue: { pode: () => true } },
      ],
    }).compileComponents();

    controlador = TestBed.inject(HttpTestingController);
  });

  function listagem() {
    return controlador.expectOne(
      (pedido) => pedido.url === '/operadoras' && pedido.method === 'GET',
    );
  }

  async function montar(): Promise<ComponentFixture<Operadoras>> {
    const fixture = TestBed.createComponent(Operadoras);
    await fixture.whenStable();
    listagem().flush(pagina([UNIMED, AMIL]));
    await fixture.whenStable();
    return fixture;
  }

  function elementoDe(fixture: ComponentFixture<Operadoras>): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  function botaoDoDialogo(fixture: ComponentFixture<Operadoras>, texto: string): HTMLButtonElement {
    const dialogo = elementoDe(fixture).querySelector('[role="dialog"]');
    return [...(dialogo?.querySelectorAll('button') ?? [])].find(
      (item) => item.textContent?.trim() === texto,
    ) as HTMLButtonElement;
  }

  function abrirExclusao(fixture: ComponentFixture<Operadoras>): void {
    (
      elementoDe(fixture).querySelector(
        'button[aria-label="Excluir Unimed Nacional"]',
      ) as HTMLButtonElement
    ).click();
  }

  it('deve abrir filtrando apenas as ativas', async () => {
    const fixture = TestBed.createComponent(Operadoras);
    await fixture.whenStable();

    const requisicao = listagem();
    expect(requisicao.request.params.get('apenasAtivos')).toBe('true');
    requisicao.flush(pagina([UNIMED]));
    await fixture.whenStable();

    expect((elementoDe(fixture).querySelector('#apenas-ativos') as HTMLInputElement).checked).toBe(
      true,
    );
  });

  it('o cabeçalho deve ter Novo, busca, apenas ativos e Atualizar nessa ordem', async () => {
    const fixture = await montar();

    const elemento = elementoDe(fixture);
    expect(elemento.querySelector('h1, h2, h3')).toBeNull();

    const cabecalho = elemento.querySelector('div.bg-superficie') as HTMLElement;
    const controles = [...cabecalho.querySelectorAll('button, input')].map((item) =>
      item instanceof HTMLButtonElement ? item.textContent?.trim() : item.id,
    );
    expect(controles).toEqual(['Novo', 'busca', 'apenas-ativos', 'Atualizar']);
    expect(cabecalho.className).toContain('shadow-sm');
  });

  it('deve mostrar a grid com o CNPJ formatado e as ações em colunas próprias', async () => {
    const fixture = await montar();

    const elemento = elementoDe(fixture);
    expect(elemento.querySelectorAll('tbody tr')).toHaveLength(2);
    expect(elemento.textContent).toContain('11.222.333/0001-81');
    expect(elemento.textContent).toContain('301000');

    const cabecalhos = [...elemento.querySelectorAll('th')].map((th) => th.textContent?.trim());
    expect(cabecalhos).toEqual(['Editar', 'Excluir', 'Nome', 'CNPJ', 'Código na ANS', 'Ativo']);

    const corpo = elemento.querySelector('tbody') as HTMLElement;
    expect(corpo.querySelector('[role="img"][aria-label="Sim"]')).toBeTruthy();
    expect(corpo.querySelector('[role="img"][aria-label="Não"]')).toBeTruthy();
  });

  it('Enter no campo de busca deve pesquisar a partir da página 0', async () => {
    const fixture = await montar();

    const campo = elementoDe(fixture).querySelector('#busca') as HTMLInputElement;
    campo.value = 'unimed';
    campo.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    campo.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key: 'Enter' }));
    await fixture.whenStable();

    const requisicao = listagem();
    expect(requisicao.request.params.get('termo')).toBe('unimed');
    expect(requisicao.request.params.get('page')).toBe('0');
    requisicao.flush(pagina([UNIMED]));
    await fixture.whenStable();

    expect(elementoDe(fixture).querySelectorAll('tbody tr')).toHaveLength(1);
  });

  it('confirmar a exclusão deve excluir e recarregar a listagem', async () => {
    const fixture = await montar();

    abrirExclusao(fixture);
    await fixture.whenStable();

    expect(elementoDe(fixture).querySelector('[role="dialog"]')?.textContent).toContain(
      'Excluir a operadora Unimed Nacional?',
    );
    controlador.expectNone('/operadoras/2');

    botaoDoDialogo(fixture, 'Excluir').click();
    await fixture.whenStable();

    const exclusao = controlador.expectOne('/operadoras/2');
    expect(exclusao.request.method).toBe('DELETE');
    exclusao.flush(null);
    await fixture.whenStable();

    expect(
      TestBed.inject(ServicoDeAvisos)
        .avisos()
        .map((aviso) => aviso.mensagem),
    ).toEqual(['Operadora excluída com sucesso!']);
    listagem().flush(pagina([AMIL]));
    await fixture.whenStable();

    expect(elementoDe(fixture).querySelectorAll('tbody tr')).toHaveLength(1);
    expect(elementoDe(fixture).querySelector('[role="dialog"]')).toBeNull();
  });

  it('erro na exclusão deve aparecer em alerta', async () => {
    const fixture = await montar();

    abrirExclusao(fixture);
    await fixture.whenStable();

    botaoDoDialogo(fixture, 'Excluir').click();
    await fixture.whenStable();

    controlador.expectOne('/operadoras/2').flush(
      {
        caminho: '/api/operadoras/2',
        campos: [],
        erro: 'Regra de negócio',
        instante: '2026-12-09T08:30:00',
        mensagem: 'Não é possível excluir: a operadora tem planos vinculados!',
        status: 400,
      },
      { status: 400, statusText: 'Bad Request' },
    );
    await fixture.whenStable();

    expect(elementoDe(fixture).querySelector('[role="alert"]')?.textContent).toContain(
      'Não é possível excluir: a operadora tem planos vinculados!',
    );
  });
});
