import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServicoDeAutenticacao } from '../../core/autenticacao/servico-de-autenticacao';
import { ServicoDeVersao } from '../../core/sistema/servico-de-versao';
import { CHAVE_DO_TEMA } from '../../core/tema/servico-de-tema';
import { Cabecalho } from './cabecalho';

const SESSAO = {
  login: 'afarias',
  nome: 'Andressa Farias',
  perfilAcessoNome: 'Vendedor',
  permissoes: [],
  token: 'jwt-de-teste',
};

describe('Cabecalho', () => {
  let controlador: HttpTestingController;
  let saiu: number;

  beforeEach(async () => {
    saiu = 0;

    await TestBed.configureTestingModule({
      imports: [Cabecalho],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    controlador = TestBed.inject(HttpTestingController);

    const entrada = TestBed.inject(ServicoDeAutenticacao).entrar({ login: 'afarias', senha: 'x' });
    controlador.expectOne('/autenticacao/login').flush(SESSAO);
    await entrada;
  });

  afterEach(() => {
    TestBed.inject(ServicoDeAutenticacao).sair();
    localStorage.removeItem(CHAVE_DO_TEMA);
    document.documentElement.classList.remove('dark');
  });

  async function montar(): Promise<ComponentFixture<Cabecalho>> {
    const fixture = TestBed.createComponent(Cabecalho);
    fixture.componentInstance.sair.subscribe(() => (saiu += 1));
    await fixture.whenStable();
    return fixture;
  }

  function elementoDe(fixture: ComponentFixture<Cabecalho>): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  function botaoDoUsuario(fixture: ComponentFixture<Cabecalho>): HTMLButtonElement {
    return elementoDe(fixture).querySelector(
      'button[aria-label="Dados do usuário"]',
    ) as HTMLButtonElement;
  }

  function painel(fixture: ComponentFixture<Cabecalho>): HTMLElement | null {
    return elementoDe(fixture).querySelector('#painel-do-usuario');
  }

  async function abrir(fixture: ComponentFixture<Cabecalho>): Promise<void> {
    botaoDoUsuario(fixture).click();
    await fixture.whenStable();
  }

  it('deve ter o HCorr à esquerda e o botão do usuário à direita', async () => {
    const fixture = await montar();

    const cabecalho = elementoDe(fixture).querySelector('header') as HTMLElement;
    const primeiro = cabecalho.firstElementChild as HTMLElement;
    expect(primeiro.textContent?.trim()).toBe('HCorr');
    expect(primeiro.className).toContain('mr-auto');
    expect(cabecalho.lastElementChild?.tagName).toBe('BUTTON');
  });

  it('fechado deve mostrar só o botão do usuário, sem nome nem Sair', async () => {
    const fixture = await montar();

    expect(botaoDoUsuario(fixture).getAttribute('aria-expanded')).toBe('false');
    expect(painel(fixture)).toBeNull();
    expect(elementoDe(fixture).textContent).not.toContain('Andressa Farias');
    expect(elementoDe(fixture).textContent).not.toContain('Sair');
  });

  it('abrir deve mostrar nome, perfil e versão', async () => {
    const fixture = await montar();

    await abrir(fixture);
    controlador.expectOne('/status').flush({ versao: '1.0.0' });
    await fixture.whenStable();

    const texto = painel(fixture)?.textContent ?? '';
    expect(botaoDoUsuario(fixture).getAttribute('aria-expanded')).toBe('true');
    expect(painel(fixture)?.getAttribute('role')).toBe('dialog');
    expect(texto).toContain('Andressa Farias');
    expect(texto).toContain('Vendedor');
    expect(texto).toContain(`Versão Sistema${TestBed.inject(ServicoDeVersao).versaoDoFrontend}`);
    expect(texto).toContain('Versão API1.0.0');
  });

  it('a versão deve ser consultada uma vez só', async () => {
    const fixture = await montar();

    await abrir(fixture);
    controlador.expectOne('/status').flush({ versao: '1.0.0' });
    await abrir(fixture);
    await abrir(fixture);

    controlador.expectNone('/status');
    expect(painel(fixture)?.textContent).toContain('1.0.0');
  });

  it('falha na versão deve mostrar indisponível', async () => {
    const fixture = await montar();

    await abrir(fixture);
    controlador
      .expectOne('/status')
      .flush(null, { status: 503, statusText: 'Service Unavailable' });
    await fixture.whenStable();

    expect(painel(fixture)?.textContent).toContain('indisponível');
  });

  it('Sair no painel deve avisar o shell e fechar o painel', async () => {
    const fixture = await montar();
    await abrir(fixture);

    const sair = [...(painel(fixture)?.querySelectorAll('button') ?? [])].find(
      (botao) => botao.textContent?.trim() === 'Sair',
    ) as HTMLButtonElement;
    sair.click();
    await fixture.whenStable();

    expect(saiu).toBe(1);
    expect(painel(fixture)).toBeNull();
  });

  it('o interruptor de modo escuro deve ligar, desligar e não fechar o painel', async () => {
    const fixture = await montar();
    await abrir(fixture);

    const interruptor = elementoDe(fixture).querySelector('#modo-escuro') as HTMLButtonElement;
    expect(interruptor.getAttribute('role')).toBe('switch');
    expect(interruptor.getAttribute('aria-checked')).toBe('false');
    expect(
      elementoDe(fixture).querySelector(`#${interruptor.getAttribute('aria-labelledby')}`)
        ?.textContent,
    ).toContain('Modo escuro');

    interruptor.click();
    await fixture.whenStable();

    expect(interruptor.getAttribute('aria-checked')).toBe('true');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(painel(fixture)).toBeTruthy();

    interruptor.click();
    await fixture.whenStable();

    expect(interruptor.getAttribute('aria-checked')).toBe('false');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('Esc deve fechar o painel e devolver o foco ao botão', async () => {
    const fixture = await montar();
    await abrir(fixture);

    document.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key: 'Escape' }));
    await fixture.whenStable();

    expect(painel(fixture)).toBeNull();
    expect(document.activeElement).toBe(botaoDoUsuario(fixture));
  });

  it('clicar fora deve fechar e clicar no botão de novo também', async () => {
    const fixture = await montar();

    await abrir(fixture);
    document.body.click();
    await fixture.whenStable();
    expect(painel(fixture)).toBeNull();

    await abrir(fixture);
    await abrir(fixture);
    expect(painel(fixture)).toBeNull();
  });
});
