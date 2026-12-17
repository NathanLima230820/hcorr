import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServicoDeAvisos } from '../../core/avisos/servico-de-avisos';
import { interceptorDeErro } from '../../core/http/interceptor-de-erro';
import { ServicoDePermissoes } from '../../core/permissoes/servico-de-permissoes';
import { TabelasPreco } from './tabelas-preco';

const ABERTA = {
  ativo: true,
  id: 2,
  nome: 'Compulsório',
  operadoraNome: 'Unimed Vitória',
  vigenciaFim: null,
  vigenciaInicio: '2027-01-01',
};
const FECHADA = {
  ativo: true,
  id: 3,
  nome: 'Livre adesão',
  operadoraNome: 'Unimed Vitória',
  vigenciaFim: '2027-12-31',
  vigenciaInicio: '2027-01-01',
};

function pagina(conteudo: unknown[]) {
  return { conteudo, pagina: 0, tamanho: 100, total: conteudo.length, ultima: true };
}

describe('TabelasPreco', () => {
  let controlador: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TabelasPreco],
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
      (pedido) => pedido.url === '/tabelas-preco' && pedido.method === 'GET',
    );
  }

  async function montar(): Promise<ComponentFixture<TabelasPreco>> {
    const fixture = TestBed.createComponent(TabelasPreco);
    await fixture.whenStable();
    const requisicao = listagem();
    expect(requisicao.request.params.get('apenasAtivos')).toBe('true');
    requisicao.flush(pagina([ABERTA, FECHADA]));
    await fixture.whenStable();
    return fixture;
  }

  function elementoDe(fixture: ComponentFixture<TabelasPreco>): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  it('deve seguir o padrão e mostrar a vigência aberta e fechada', async () => {
    const fixture = await montar();

    const elemento = elementoDe(fixture);
    const cabecalho = elemento.querySelector('div.bg-superficie') as HTMLElement;
    const controles = [...cabecalho.querySelectorAll('button, input')].map((item) =>
      item instanceof HTMLButtonElement ? item.textContent?.trim() : item.id,
    );
    expect(controles).toEqual(['Novo', 'busca', 'apenas-ativos', 'Atualizar']);

    const cabecalhos = [...elemento.querySelectorAll('th')].map((th) => th.textContent?.trim());
    expect(cabecalhos).toEqual(['Editar', 'Excluir', 'Nome', 'Operadora', 'Vigência', 'Ativo']);
    expect(elemento.textContent).toContain('Desde 01/01/2027');
    expect(elemento.textContent).toContain('01/01/2027 a 31/12/2027');
  });

  it('confirmar a exclusão deve excluir, avisar e recarregar', async () => {
    const fixture = await montar();

    (
      elementoDe(fixture).querySelector(
        'button[aria-label="Excluir Compulsório"]',
      ) as HTMLButtonElement
    ).click();
    await fixture.whenStable();

    const dialogo = elementoDe(fixture).querySelector('[role="dialog"]') as HTMLElement;
    expect(dialogo.textContent).toContain('Excluir a tabela de preço Compulsório?');
    (
      [...dialogo.querySelectorAll('button')].find(
        (botao) => botao.textContent?.trim() === 'Excluir',
      ) as HTMLButtonElement
    ).click();
    await fixture.whenStable();

    controlador.expectOne('/tabelas-preco/2').flush(null);
    await fixture.whenStable();

    expect(
      TestBed.inject(ServicoDeAvisos)
        .avisos()
        .map((aviso) => aviso.mensagem),
    ).toEqual(['Tabela de preço excluída com sucesso!']);
    listagem().flush(pagina([FECHADA]));
    await fixture.whenStable();
    expect(elementoDe(fixture).querySelectorAll('tbody tr')).toHaveLength(1);
  });
});
