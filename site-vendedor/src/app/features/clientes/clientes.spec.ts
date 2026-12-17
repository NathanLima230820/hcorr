import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { interceptorDeErro } from '../../core/http/interceptor-de-erro';
import { Clientes } from './clientes';

const MARIANA = {
  ativo: true,
  cidade: 'São Paulo',
  documento: '52998224725',
  id: 7,
  nome: 'Mariana Souza',
  tipo: 'PESSOA_FISICA',
  uf: 'SP',
};

function pagina(conteudo: unknown[]) {
  return { conteudo, pagina: 0, tamanho: 100, total: conteudo.length, ultima: true };
}

describe('Clientes do site', () => {
  let controlador: HttpTestingController;
  let navegacoes: unknown[][];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Clientes],
      providers: [
        provideHttpClient(withInterceptors([interceptorDeErro])),
        provideHttpClientTesting(),
        provideRouter([]),
      ],
    }).compileComponents();

    controlador = TestBed.inject(HttpTestingController);
    navegacoes = [];
    TestBed.inject(Router).navigate = (comandos: unknown[]) => {
      navegacoes.push(comandos);
      return Promise.resolve(true);
    };
  });

  async function montar(): Promise<ComponentFixture<Clientes>> {
    const fixture = TestBed.createComponent(Clientes);
    await fixture.whenStable();
    const requisicao = controlador.expectOne(
      (pedido) => pedido.url === '/portal/clientes' && pedido.method === 'GET',
    );
    expect(requisicao.request.params.get('apenasAtivos')).toBe('true');
    requisicao.flush(pagina([MARIANA]));
    await fixture.whenStable();
    return fixture;
  }

  it('deve listar os clientes do vendedor só com a ação de editar', async () => {
    const fixture = await montar();

    const elemento = fixture.nativeElement as HTMLElement;
    const cabecalhos = [...elemento.querySelectorAll('th')].map((th) => th.textContent?.trim());
    expect(cabecalhos).toEqual(['Editar', 'Tipo', 'Nome', 'CPF/CNPJ', 'Cidade/UF', 'Ativo']);
    expect(elemento.textContent).toContain('529.982.247-25');
    expect(elemento.querySelector('button[aria-label="Excluir Mariana Souza"]')).toBeNull();
  });

  it('Novo e Editar devem ir para as rotas do cadastro', async () => {
    const fixture = await montar();
    const elemento = fixture.nativeElement as HTMLElement;

    (
      [...elemento.querySelectorAll('button')].find(
        (botao) => botao.textContent?.trim() === 'Novo',
      ) as HTMLButtonElement
    ).click();
    (
      elemento.querySelector('button[aria-label="Editar Mariana Souza"]') as HTMLButtonElement
    ).click();

    expect(navegacoes).toEqual([
      ['/clientes', 'novo'],
      ['/clientes', 7],
    ]);
  });
});
