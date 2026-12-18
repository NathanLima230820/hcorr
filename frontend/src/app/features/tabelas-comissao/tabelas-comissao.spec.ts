import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { interceptorDeErro } from '../../core/http/interceptor-de-erro';
import { ServicoDePermissoes } from '../../core/permissoes/servico-de-permissoes';
import { TabelasComissao } from './tabelas-comissao';

const PADRAO = {
  ativo: true,
  id: 5,
  nome: 'Padrão Unimed',
  vigenciaFim: null,
  vigenciaInicio: '2027-01-01',
};

function pagina(conteudo: unknown[]) {
  return { conteudo, pagina: 0, tamanho: 100, total: conteudo.length, ultima: true };
}

describe('TabelasComissao', () => {
  let controlador: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TabelasComissao],
      providers: [
        provideHttpClient(withInterceptors([interceptorDeErro])),
        provideHttpClientTesting(),
        { provide: ServicoDePermissoes, useValue: { pode: () => true } },
      ],
    }).compileComponents();

    controlador = TestBed.inject(HttpTestingController);
  });

  async function montar(): Promise<ComponentFixture<TabelasComissao>> {
    const fixture = TestBed.createComponent(TabelasComissao);
    await fixture.whenStable();
    const requisicao = controlador.expectOne(
      (pedido) => pedido.url === '/tabelas-comissao' && pedido.method === 'GET',
    );
    expect(requisicao.request.params.get('apenasAtivos')).toBe('true');
    requisicao.flush(pagina([PADRAO]));
    await fixture.whenStable();
    return fixture;
  }

  it('a grid deve ter nome, vigência e ativo, com as ações em colunas próprias', async () => {
    const fixture = await montar();

    const elemento = fixture.nativeElement as HTMLElement;
    const cabecalhos = [...elemento.querySelectorAll('th')].map((th) => th.textContent?.trim());
    expect(cabecalhos).toEqual(['Editar', 'Excluir', 'Nome', 'Vigência', 'Ativo']);
    expect(elemento.textContent).toContain('Desde 01/01/2027');
  });

  it('a exclusão em uso deve mostrar o erro do backend', async () => {
    const fixture = await montar();
    const elemento = fixture.nativeElement as HTMLElement;

    (elemento.querySelector('button[aria-label="Excluir Padrão Unimed"]') as HTMLElement).click();
    await fixture.whenStable();
    const confirmar = [
      ...(elemento.querySelector('[role="dialog"]')?.querySelectorAll('button') ?? []),
    ].find((botao) => botao.textContent?.trim() === 'Excluir') as HTMLButtonElement;
    confirmar.click();
    await fixture.whenStable();

    controlador.expectOne('/tabelas-comissao/5').flush(
      {
        caminho: '/api/tabelas-comissao/5',
        campos: [],
        erro: 'Regra de negócio',
        instante: '2026-12-17T08:30:00',
        mensagem: 'Não é possível excluir: a tabela está vinculada a vendedores!',
        status: 400,
      },
      { status: 400, statusText: 'Bad Request' },
    );
    await fixture.whenStable();

    expect(elemento.querySelector('[role="alert"]')?.textContent).toContain(
      'Não é possível excluir: a tabela está vinculada a vendedores!',
    );
  });
});
