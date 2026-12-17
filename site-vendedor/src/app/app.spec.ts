import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { hcorr } from '../../package.json';
import { App } from './app';
import { ServicoDeAutenticacao } from './core/autenticacao/servico-de-autenticacao';
import { interceptorDeErro } from './core/http/interceptor-de-erro';

const SESSAO = { login: 'nlima', nome: 'Nathan Lima', token: 'jwt', trocarSenha: true };

describe('App do site', () => {
  let controlador: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideHttpClient(withInterceptors([interceptorDeErro])),
        provideHttpClientTesting(),
        provideRouter([]),
      ],
    }).compileComponents();

    controlador = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    TestBed.inject(ServicoDeAutenticacao).sair();
  });

  async function montar(): Promise<ComponentFixture<App>> {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    controlador.match('/status').forEach((pedido) => pedido.flush({ versao: hcorr.apiMinima }));
    await fixture.whenStable();
    return fixture;
  }

  it('sem sessão deve mostrar o login do vendedor', async () => {
    const fixture = await montar();

    const elemento = fixture.nativeElement as HTMLElement;
    expect(elemento.querySelector('h1')?.textContent).toContain('HCorr Vendedor');
    expect(elemento.querySelector('#login')).toBeTruthy();
    expect(elemento.querySelector('nav')).toBeNull();
  });

  it('primeiro acesso deve abrir o menu e o modal de troca de senha', async () => {
    const fixture = await montar();
    const entrada = TestBed.inject(ServicoDeAutenticacao).entrar({
      login: 'nlima',
      senha: 'padrao123',
    });
    controlador.expectOne('/portal/autenticacao/login').flush(SESSAO);
    await entrada;
    await fixture.whenStable();

    const elemento = fixture.nativeElement as HTMLElement;
    const links = [...elemento.querySelectorAll('nav a')].map((link) => link.textContent?.trim());
    expect(links).toEqual(['Clientes']);
    expect(elemento.querySelector('[aria-label="Dados do usuário"]')).toBeTruthy();
    expect(elemento.querySelector('[role="dialog"]')?.textContent).toContain('Troque a sua senha');
    expect(elemento.textContent).not.toContain('Trocar senha');
  });
});
