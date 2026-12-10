import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServicoDeAvisos } from '../../core/avisos/servico-de-avisos';
import { interceptorDeErro } from '../../core/http/interceptor-de-erro';
import { ServicoDePermissoes } from '../../core/permissoes/servico-de-permissoes';
import { PerfisAcesso } from './perfis-acesso';

const ATENDENTE = { ativo: false, id: 4, nome: 'Atendente' };
const VENDEDOR = { ativo: true, id: 3, nome: 'Vendedor' };

function pagina(conteudo: unknown[]) {
  return { conteudo, pagina: 0, tamanho: 100, total: conteudo.length, ultima: true };
}

describe('PerfisAcesso', () => {
  let controlador: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PerfisAcesso],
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
      (pedido) => pedido.url === '/perfis-acesso' && pedido.method === 'GET',
    );
  }

  async function montar(): Promise<ComponentFixture<PerfisAcesso>> {
    const fixture = TestBed.createComponent(PerfisAcesso);
    await fixture.whenStable();
    const requisicao = listagem();
    expect(requisicao.request.params.get('apenasAtivos')).toBe('true');
    requisicao.flush(pagina([VENDEDOR, ATENDENTE]));
    await fixture.whenStable();
    return fixture;
  }

  function elementoDe(fixture: ComponentFixture<PerfisAcesso>): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  it('deve seguir o padrão de listagem: cabeçalho, grid e ações separadas', async () => {
    const fixture = await montar();

    const elemento = elementoDe(fixture);
    expect(elemento.querySelector('h1, h2, h3')).toBeNull();
    const cabecalho = elemento.querySelector('div.bg-superficie') as HTMLElement;
    const controles = [...cabecalho.querySelectorAll('button, input')].map((item) =>
      item instanceof HTMLButtonElement ? item.textContent?.trim() : item.id,
    );
    expect(controles).toEqual(['Novo', 'busca', 'apenas-ativos', 'Atualizar']);

    const cabecalhos = [...elemento.querySelectorAll('th')].map((th) => th.textContent?.trim());
    expect(cabecalhos).toEqual(['Editar', 'Excluir', 'Nome', 'Ativo']);
    expect(elemento.querySelectorAll('tbody tr')).toHaveLength(2);
  });

  it('confirmar a exclusão deve excluir e recarregar', async () => {
    const fixture = await montar();

    (
      elementoDe(fixture).querySelector(
        'button[aria-label="Excluir Vendedor"]',
      ) as HTMLButtonElement
    ).click();
    await fixture.whenStable();

    const dialogo = elementoDe(fixture).querySelector('[role="dialog"]') as HTMLElement;
    expect(dialogo.textContent).toContain('Excluir o perfil de acesso Vendedor?');

    (
      [...dialogo.querySelectorAll('button')].find(
        (botao) => botao.textContent?.trim() === 'Excluir',
      ) as HTMLButtonElement
    ).click();
    await fixture.whenStable();

    const exclusao = controlador.expectOne('/perfis-acesso/3');
    expect(exclusao.request.method).toBe('DELETE');
    exclusao.flush(null);
    await fixture.whenStable();

    expect(
      TestBed.inject(ServicoDeAvisos)
        .avisos()
        .map((aviso) => aviso.mensagem),
    ).toEqual(['Perfil de acesso excluído com sucesso!']);
    listagem().flush(pagina([ATENDENTE]));
    await fixture.whenStable();

    expect(elementoDe(fixture).querySelectorAll('tbody tr')).toHaveLength(1);
  });

  it('erro na exclusão deve aparecer em alerta', async () => {
    const fixture = await montar();

    (
      elementoDe(fixture).querySelector(
        'button[aria-label="Excluir Vendedor"]',
      ) as HTMLButtonElement
    ).click();
    await fixture.whenStable();

    (
      [
        ...(elementoDe(fixture).querySelector('[role="dialog"]') as HTMLElement).querySelectorAll(
          'button',
        ),
      ].find((botao) => botao.textContent?.trim() === 'Excluir') as HTMLButtonElement
    ).click();
    await fixture.whenStable();

    controlador.expectOne('/perfis-acesso/3').flush(
      {
        caminho: '/api/perfis-acesso/3',
        campos: [],
        erro: 'Regra de negócio',
        instante: '2026-12-10T08:30:00',
        mensagem: 'Não é possível excluir: o perfil de acesso tem usuários vinculados!',
        status: 400,
      },
      { status: 400, statusText: 'Bad Request' },
    );
    await fixture.whenStable();

    expect(elementoDe(fixture).querySelector('[role="alert"]')?.textContent).toContain(
      'Não é possível excluir: o perfil de acesso tem usuários vinculados!',
    );
  });
});
