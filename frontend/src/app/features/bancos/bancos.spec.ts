import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServicoDeAvisos } from '../../core/avisos/servico-de-avisos';
import { interceptorDeErro } from '../../core/http/interceptor-de-erro';
import { ServicoDePermissoes } from '../../core/permissoes/servico-de-permissoes';
import { Bancos } from './bancos';

const BB = { ativo: false, codigo: '001', id: 3, nome: 'Banco do Brasil' };
const ITAU = { ativo: true, codigo: '341', id: 2, nome: 'Itaú' };

function pagina(conteudo: unknown[], ultima = true, total = conteudo.length) {
  return { conteudo, pagina: 0, tamanho: 100, total, ultima };
}

describe('Bancos', () => {
  let controlador: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Bancos],
      providers: [
        provideHttpClient(withInterceptors([interceptorDeErro])),
        provideHttpClientTesting(),
        { provide: ServicoDePermissoes, useValue: { pode: () => true } },
      ],
    }).compileComponents();

    controlador = TestBed.inject(HttpTestingController);
  });

  function listagem() {
    return controlador.expectOne((pedido) => pedido.url === '/bancos' && pedido.method === 'GET');
  }

  async function montar(): Promise<ComponentFixture<Bancos>> {
    const fixture = TestBed.createComponent(Bancos);
    await fixture.whenStable();
    listagem().flush(pagina([ITAU, BB]));
    await fixture.whenStable();
    return fixture;
  }

  function elementoDe(fixture: ComponentFixture<Bancos>): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  it('deve abrir filtrando apenas os ativos, com o cabeçalho padrão', async () => {
    const fixture = TestBed.createComponent(Bancos);
    await fixture.whenStable();

    const requisicao = listagem();
    expect(requisicao.request.params.get('apenasAtivos')).toBe('true');
    requisicao.flush(pagina([ITAU]));
    await fixture.whenStable();

    const cabecalho = elementoDe(fixture).querySelector('div.bg-superficie') as HTMLElement;
    const controles = [...cabecalho.querySelectorAll('button, input')].map((item) =>
      item instanceof HTMLButtonElement ? item.textContent?.trim() : item.id,
    );
    expect(controles).toEqual(['Novo', 'busca', 'apenas-ativos', 'Atualizar']);
    expect((elementoDe(fixture).querySelector('#busca') as HTMLInputElement).placeholder).toBe(
      'Código ou nome',
    );
  });

  it('a grid deve ter código, nome, ativo e as ações em colunas próprias', async () => {
    const fixture = await montar();

    const elemento = elementoDe(fixture);
    const cabecalhos = [...elemento.querySelectorAll('th')].map((th) => th.textContent?.trim());
    expect(cabecalhos).toEqual(['Editar', 'Excluir', 'Código', 'Nome', 'Ativo']);
    expect(elemento.textContent).toContain('341');
    expect(elemento.querySelector('button[aria-label="Excluir Itaú"]')).toBeTruthy();
  });

  it('confirmar a exclusão deve excluir, avisar e recarregar', async () => {
    const fixture = await montar();

    (elementoDe(fixture).querySelector('button[aria-label="Excluir Itaú"]') as HTMLElement).click();
    await fixture.whenStable();
    expect(elementoDe(fixture).querySelector('[role="dialog"]')?.textContent).toContain(
      'Excluir o banco Itaú?',
    );

    const confirmar = [
      ...(elementoDe(fixture).querySelector('[role="dialog"]')?.querySelectorAll('button') ?? []),
    ].find((botao) => botao.textContent?.trim() === 'Excluir') as HTMLButtonElement;
    confirmar.click();
    await fixture.whenStable();

    const exclusao = controlador.expectOne('/bancos/2');
    expect(exclusao.request.method).toBe('DELETE');
    exclusao.flush(null);
    await fixture.whenStable();

    expect(
      TestBed.inject(ServicoDeAvisos)
        .avisos()
        .map((aviso) => aviso.mensagem),
    ).toEqual(['Banco excluído com sucesso!']);
    listagem().flush(pagina([BB]));
  });
});
