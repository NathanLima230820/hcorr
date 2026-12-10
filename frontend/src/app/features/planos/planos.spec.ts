import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServicoDeAvisos } from '../../core/avisos/servico-de-avisos';
import { interceptorDeErro } from '../../core/http/interceptor-de-erro';
import { ServicoDePermissoes } from '../../core/permissoes/servico-de-permissoes';
import { Planos } from './planos';

const AMIL_400 = {
  acomodacao: 'APARTAMENTO',
  ativo: false,
  codigoAns: '481111112',
  id: 3,
  nome: 'Amil 400',
  operadoraNome: 'Amil',
};
const ESSENCIAL = {
  acomodacao: 'ENFERMARIA',
  ativo: true,
  codigoAns: '471234561',
  id: 2,
  nome: 'Essencial',
  operadoraNome: 'Unimed Nacional',
};

function pagina(conteudo: unknown[], ultima = true, total = conteudo.length) {
  return { conteudo, pagina: 0, tamanho: 100, total, ultima };
}

describe('Planos', () => {
  let controlador: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Planos],
      providers: [
        provideHttpClient(withInterceptors([interceptorDeErro])),
        provideHttpClientTesting(),
        { provide: ServicoDePermissoes, useValue: { pode: () => true } },
      ],
    }).compileComponents();

    controlador = TestBed.inject(HttpTestingController);
  });

  function listagem() {
    return controlador.expectOne((pedido) => pedido.url === '/planos' && pedido.method === 'GET');
  }

  async function montar(): Promise<ComponentFixture<Planos>> {
    const fixture = TestBed.createComponent(Planos);
    await fixture.whenStable();
    listagem().flush(pagina([ESSENCIAL, AMIL_400]));
    await fixture.whenStable();
    return fixture;
  }

  function elementoDe(fixture: ComponentFixture<Planos>): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  it('deve abrir filtrando apenas os ativos e com o cabeçalho padrão', async () => {
    const fixture = TestBed.createComponent(Planos);
    await fixture.whenStable();

    const requisicao = listagem();
    expect(requisicao.request.params.get('apenasAtivos')).toBe('true');
    requisicao.flush(pagina([ESSENCIAL]));
    await fixture.whenStable();

    const elemento = elementoDe(fixture);
    expect(elemento.querySelector('h1, h2, h3')).toBeNull();
    const cabecalho = elemento.querySelector('div.bg-superficie') as HTMLElement;
    const controles = [...cabecalho.querySelectorAll('button, input')].map((item) =>
      item instanceof HTMLButtonElement ? item.textContent?.trim() : item.id,
    );
    expect(controles).toEqual(['Novo', 'busca', 'apenas-ativos', 'Atualizar']);
  });

  it('a grid deve mostrar o nome da operadora e as ações em colunas próprias', async () => {
    const fixture = await montar();

    const elemento = elementoDe(fixture);
    expect(elemento.querySelectorAll('tbody tr')).toHaveLength(2);
    expect(elemento.textContent).toContain('Unimed Nacional');

    const cabecalhos = [...elemento.querySelectorAll('th')].map((th) => th.textContent?.trim());
    expect(cabecalhos).toEqual([
      'Editar',
      'Excluir',
      'Nome',
      'Operadora',
      'Código na ANS',
      'Acomodação',
      'Ativo',
    ]);

    const primeira = elemento.querySelector('tbody tr') as HTMLElement;
    expect(primeira.textContent).toContain('Enfermaria');
    expect(elemento.textContent).toContain('Apartamento');
    expect(elemento.textContent).not.toContain('ENFERMARIA');
  });

  it('confirmar a exclusão deve excluir e recarregar a listagem', async () => {
    const fixture = await montar();

    (
      elementoDe(fixture).querySelector(
        'button[aria-label="Excluir Essencial"]',
      ) as HTMLButtonElement
    ).click();
    await fixture.whenStable();

    const dialogo = elementoDe(fixture).querySelector('[role="dialog"]') as HTMLElement;
    expect(dialogo.textContent).toContain('Excluir o plano Essencial?');
    controlador.expectNone('/planos/2');

    (
      [...dialogo.querySelectorAll('button')].find(
        (item) => item.textContent?.trim() === 'Excluir',
      ) as HTMLButtonElement
    ).click();
    await fixture.whenStable();

    const exclusao = controlador.expectOne('/planos/2');
    expect(exclusao.request.method).toBe('DELETE');
    exclusao.flush(null);
    await fixture.whenStable();

    expect(
      TestBed.inject(ServicoDeAvisos)
        .avisos()
        .map((aviso) => aviso.mensagem),
    ).toEqual(['Plano excluído com sucesso!']);
    listagem().flush(pagina([AMIL_400]));
    await fixture.whenStable();

    expect(elementoDe(fixture).querySelectorAll('tbody tr')).toHaveLength(1);
  });
});
