import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { hcorr } from '../../../../package.json';
import { ServicoDeAutenticacao } from '../../core/autenticacao/servico-de-autenticacao';
import { ServicoDeTema } from '../../core/tema/servico-de-tema';
import { Cabecalho } from './cabecalho';

const SESSAO = { login: 'nlima', nome: 'Nathan Lima', token: 'jwt', trocarSenha: false };

describe('Cabecalho do site', () => {
  let controlador: HttpTestingController;
  let saiu: number;

  beforeEach(async () => {
    saiu = 0;

    await TestBed.configureTestingModule({
      imports: [Cabecalho],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    controlador = TestBed.inject(HttpTestingController);
    const entrada = TestBed.inject(ServicoDeAutenticacao).entrar({
      login: 'nlima',
      senha: 'minha123',
    });
    controlador.expectOne('/portal/autenticacao/login').flush(SESSAO);
    await entrada;
  });

  afterEach(() => {
    TestBed.inject(ServicoDeAutenticacao).sair();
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

  async function abrirPainel(fixture: ComponentFixture<Cabecalho>): Promise<void> {
    (elementoDe(fixture).querySelector('[aria-label="Dados do usuário"]') as HTMLElement).click();
    await fixture.whenStable();
    controlador.match('/status').forEach((pedido) => pedido.flush({ versao: hcorr.apiMinima }));
    await fixture.whenStable();
  }

  it('o menu deve ter só Clientes e o resto deve ficar no painel do usuário', async () => {
    const fixture = await montar();

    const elemento = elementoDe(fixture);
    const links = [...elemento.querySelectorAll('nav a')].map((link) => link.textContent?.trim());
    expect(links).toEqual(['Clientes']);
    expect(elemento.querySelector('#painel-do-usuario')).toBeNull();
    expect(elemento.textContent).not.toContain('Sair');
  });

  it('o painel deve mostrar o usuário, Meus dados, Modo escuro e Sair', async () => {
    const fixture = await montar();
    await abrirPainel(fixture);

    const painel = elementoDe(fixture).querySelector('#painel-do-usuario') as HTMLElement;
    expect(painel.textContent).toContain('Nathan Lima');
    expect(painel.textContent).toContain('nlima');
    expect(painel.querySelector('#link-meus-dados')?.getAttribute('href')).toBe('/meus-dados');
    expect(painel.querySelector('#modo-escuro')?.getAttribute('role')).toBe('switch');
    expect(document.activeElement?.id).toBe('link-meus-dados');
  });

  it('o interruptor deve trocar o tema e Sair deve avisar o shell', async () => {
    const fixture = await montar();
    const tema = TestBed.inject(ServicoDeTema);
    const antes = tema.escuro();
    await abrirPainel(fixture);

    (elementoDe(fixture).querySelector('#modo-escuro') as HTMLButtonElement).click();
    await fixture.whenStable();
    expect(tema.escuro()).toBe(!antes);
    tema.alternar();

    const sair = [...elementoDe(fixture).querySelectorAll('#painel-do-usuario button')].find(
      (botao) => botao.textContent?.trim() === 'Sair',
    ) as HTMLButtonElement;
    sair.click();
    await fixture.whenStable();

    expect(saiu).toBe(1);
    expect(elementoDe(fixture).querySelector('#painel-do-usuario')).toBeNull();
  });

  it('Esc deve fechar o painel e devolver o foco ao botão do usuário', async () => {
    const fixture = await montar();
    await abrirPainel(fixture);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await fixture.whenStable();

    expect(elementoDe(fixture).querySelector('#painel-do-usuario')).toBeNull();
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Dados do usuário');
  });
});
