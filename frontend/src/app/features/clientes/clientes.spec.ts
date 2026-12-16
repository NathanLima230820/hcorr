import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServicoDeAvisos } from '../../core/avisos/servico-de-avisos';
import { interceptorDeErro } from '../../core/http/interceptor-de-erro';
import { ServicoDePermissoes } from '../../core/permissoes/servico-de-permissoes';
import { Clientes } from './clientes';

const ACME = {
  ativo: true,
  cidade: null,
  documento: '11222333000181',
  id: 3,
  nome: 'Acme Comércio Ltda',
  tipo: 'PESSOA_JURIDICA',
  uf: null,
};
const MARIANA = {
  ativo: true,
  cidade: 'São Paulo',
  documento: '52998224725',
  id: 2,
  nome: 'Mariana Souza',
  tipo: 'PESSOA_FISICA',
  uf: 'SP',
};

function pagina(conteudo: unknown[]) {
  return { conteudo, pagina: 0, tamanho: 100, total: conteudo.length, ultima: true };
}

describe('Clientes', () => {
  let controlador: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Clientes],
      providers: [
        provideHttpClient(withInterceptors([interceptorDeErro])),
        provideHttpClientTesting(),
        { provide: ServicoDePermissoes, useValue: { pode: () => true } },
      ],
    }).compileComponents();

    controlador = TestBed.inject(HttpTestingController);
  });

  function listagem() {
    return controlador.expectOne((pedido) => pedido.url === '/clientes' && pedido.method === 'GET');
  }

  async function montar(): Promise<ComponentFixture<Clientes>> {
    const fixture = TestBed.createComponent(Clientes);
    await fixture.whenStable();
    listagem().flush(pagina([MARIANA, ACME]));
    await fixture.whenStable();
    return fixture;
  }

  function elementoDe(fixture: ComponentFixture<Clientes>): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  it('deve seguir o padrão de listagem e abrir filtrando os ativos', async () => {
    const fixture = TestBed.createComponent(Clientes);
    await fixture.whenStable();
    const requisicao = listagem();
    expect(requisicao.request.params.get('apenasAtivos')).toBe('true');
    requisicao.flush(pagina([MARIANA]));
    await fixture.whenStable();

    const cabecalho = elementoDe(fixture).querySelector('div.bg-superficie') as HTMLElement;
    const controles = [...cabecalho.querySelectorAll('button, input')].map((item) =>
      item instanceof HTMLButtonElement ? item.textContent?.trim() : item.id,
    );
    expect(controles).toEqual(['Novo', 'busca', 'apenas-ativos', 'Atualizar']);
    expect((elementoDe(fixture).querySelector('#busca') as HTMLInputElement).placeholder).toBe(
      'Nome, CPF, CNPJ ou e-mail',
    );
  });

  it('a grid deve formatar CPF e CNPJ pelo tipo e juntar cidade e UF', async () => {
    const fixture = await montar();

    const elemento = elementoDe(fixture);
    const cabecalhos = [...elemento.querySelectorAll('th')].map((th) => th.textContent?.trim());
    expect(cabecalhos).toEqual([
      'Editar',
      'Excluir',
      'Tipo',
      'Nome',
      'CPF/CNPJ',
      'Cidade/UF',
      'Ativo',
    ]);
    expect(elemento.textContent).toContain('529.982.247-25');
    expect(elemento.textContent).toContain('11.222.333/0001-81');
    expect(elemento.textContent).toContain('São Paulo/SP');
  });

  it('o tipo deve aparecer como sigla e ser lido por extenso', async () => {
    const fixture = await montar();

    const primeira = elementoDe(fixture).querySelector('tbody tr') as HTMLElement;
    const sigla = primeira.querySelector('span[aria-hidden="true"]') as HTMLElement;
    expect(sigla.textContent?.trim()).toBe('PF');
    expect(sigla.getAttribute('title')).toBe('Pessoa física');
    expect(primeira.querySelector('.sr-only')?.textContent?.trim()).toBe('Pessoa física');
  });

  it('confirmar a exclusão deve excluir, avisar e recarregar', async () => {
    const fixture = await montar();

    (
      elementoDe(fixture).querySelector(
        'button[aria-label="Excluir Mariana Souza"]',
      ) as HTMLButtonElement
    ).click();
    await fixture.whenStable();

    const dialogo = elementoDe(fixture).querySelector('[role="dialog"]') as HTMLElement;
    expect(dialogo.textContent).toContain('Excluir o cliente Mariana Souza?');
    (
      [...dialogo.querySelectorAll('button')].find(
        (botao) => botao.textContent?.trim() === 'Excluir',
      ) as HTMLButtonElement
    ).click();
    await fixture.whenStable();

    controlador.expectOne('/clientes/2').flush(null);
    await fixture.whenStable();

    expect(
      TestBed.inject(ServicoDeAvisos)
        .avisos()
        .map((aviso) => aviso.mensagem),
    ).toEqual(['Cliente excluído com sucesso!']);
    listagem().flush(pagina([ACME]));
    await fixture.whenStable();
    expect(elementoDe(fixture).querySelectorAll('tbody tr')).toHaveLength(1);
  });
});
