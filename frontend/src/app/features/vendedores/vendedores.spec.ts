import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServicoDeAvisos } from '../../core/avisos/servico-de-avisos';
import { interceptorDeErro } from '../../core/http/interceptor-de-erro';
import { ServicoDePermissoes } from '../../core/permissoes/servico-de-permissoes';
import { Vendedores } from './vendedores';

const NATHAN = {
  ativo: true,
  cpf: '52998224725',
  id: 4,
  login: 'nlima',
  nome: 'Nathan Lima',
  telefone: '27999998888',
};

function pagina(conteudo: unknown[], ultima = true, total = conteudo.length) {
  return { conteudo, pagina: 0, tamanho: 100, total, ultima };
}

describe('Vendedores', () => {
  let controlador: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Vendedores],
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
      (pedido) => pedido.url === '/vendedores' && pedido.method === 'GET',
    );
  }

  async function montar(): Promise<ComponentFixture<Vendedores>> {
    const fixture = TestBed.createComponent(Vendedores);
    await fixture.whenStable();
    listagem().flush(pagina([NATHAN]));
    await fixture.whenStable();
    return fixture;
  }

  function elementoDe(fixture: ComponentFixture<Vendedores>): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  it('a grid deve mostrar nome, login, CPF e telefone formatados', async () => {
    const fixture = await montar();

    const elemento = elementoDe(fixture);
    const cabecalhos = [...elemento.querySelectorAll('th')].map((th) => th.textContent?.trim());
    expect(cabecalhos).toEqual(['Editar', 'Excluir', 'Nome', 'Login', 'CPF', 'Telefone', 'Ativo']);
    expect(elemento.textContent).toContain('nlima');
    expect(elemento.textContent).toContain('529.982.247-25');
    expect(elemento.textContent).toContain('(27) 99999-8888');
    expect((elemento.querySelector('#busca') as HTMLInputElement).placeholder).toBe(
      'Nome, login ou CPF',
    );
  });

  it('excluir deve avisar que o usuário sai junto', async () => {
    const fixture = await montar();

    (
      elementoDe(fixture).querySelector('button[aria-label="Excluir Nathan Lima"]') as HTMLElement
    ).click();
    await fixture.whenStable();

    const dialogo = elementoDe(fixture).querySelector('[role="dialog"]') as HTMLElement;
    expect(dialogo.textContent).toContain('Excluir o vendedor Nathan Lima e o usuário dele?');

    const confirmar = [...dialogo.querySelectorAll('button')].find(
      (botao) => botao.textContent?.trim() === 'Excluir',
    ) as HTMLButtonElement;
    confirmar.click();
    await fixture.whenStable();

    controlador.expectOne('/vendedores/4').flush(null);
    await fixture.whenStable();

    expect(
      TestBed.inject(ServicoDeAvisos)
        .avisos()
        .map((aviso) => aviso.mensagem),
    ).toEqual(['Vendedor excluído com sucesso!']);
    listagem().flush(pagina([]));
  });
});
