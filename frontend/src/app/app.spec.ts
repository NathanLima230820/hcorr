import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { App } from './app';
import { ServicoDeAbas } from './core/abas/servico-de-abas';
import { ServicoDeVersao } from './core/sistema/servico-de-versao';

const SESSAO = { login: 'admin', nome: 'Administrador', permissoes: [], token: 'jwt-de-teste' };
const SELETOR_DO_MENU = 'nav[aria-label="Menu principal"]';

async function aguardar(fixture: ComponentFixture<App>, condicao: () => boolean): Promise<void> {
  for (let tentativa = 0; tentativa < 50; tentativa += 1) {
    await fixture.whenStable();
    if (condicao()) {
      return;
    }
    await new Promise((resolve) => setTimeout(resolve));
  }
  throw new Error('A condição esperada pelo teste não aconteceu a tempo!');
}

describe('App', () => {
  let controlador: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    controlador = TestBed.inject(HttpTestingController);
  });

  async function autenticarPelaTela(fixture: ComponentFixture<App>): Promise<void> {
    await fixture.whenStable();

    const elemento = fixture.nativeElement as HTMLElement;

    for (const [id, valor] of [
      ['login', 'admin'],
      ['senha', 'admin'],
    ]) {
      const campo = elemento.querySelector(`#${id}`) as HTMLInputElement;
      campo.value = valor;
      campo.dispatchEvent(new Event('input'));
    }
    await fixture.whenStable();

    (elemento.querySelector('form') as HTMLFormElement).dispatchEvent(
      new Event('submit', { cancelable: true }),
    );
    await fixture.whenStable();

    controlador.expectOne('/autenticacao/login').flush(SESSAO);
    await aguardar(fixture, () => elemento.querySelector(SELETOR_DO_MENU) !== null);
  }

  it('API de outro major deve bloquear com a tela de versão incompatível', async () => {
    const fixture = TestBed.createComponent(App);
    const servicoDeVersao = TestBed.inject(ServicoDeVersao);
    await fixture.whenStable();

    controlador.expectOne('/status').flush({ versao: `${servicoDeVersao.majorExigido + 1}.0.0` });
    await fixture.whenStable();

    const elemento = fixture.nativeElement as HTMLElement;
    expect(elemento.querySelector('[role="alert"]')?.textContent).toContain('Versão incompatível');
    expect(elemento.textContent).toContain(`Esta tela (${servicoDeVersao.versaoDoFrontend})`);
    expect(elemento.querySelector('label[for="senha"]')).toBeNull();
  });

  it('API compatível não deve bloquear o login', async () => {
    const fixture = TestBed.createComponent(App);
    const servicoDeVersao = TestBed.inject(ServicoDeVersao);
    await fixture.whenStable();

    controlador.expectOne('/status').flush({ versao: servicoDeVersao.apiMinima });
    await fixture.whenStable();

    const elemento = fixture.nativeElement as HTMLElement;
    expect(elemento.textContent).not.toContain('Versão incompatível');
    expect(elemento.querySelector('label[for="senha"]')).toBeTruthy();
  });

  it('sem sessão deve mostrar a tela de login e nenhuma aba', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();

    const elemento = fixture.nativeElement as HTMLElement;
    expect(elemento.querySelector('label[for="senha"]')).toBeTruthy();
    expect(elemento.querySelector(SELETOR_DO_MENU)).toBeNull();
    expect(elemento.querySelector('nav[aria-label="Abas abertas"]')).toBeNull();
  });

  it('o cabeçalho e as abas devem vir na largura toda, com o menu e o conteúdo abaixo', async () => {
    const fixture = TestBed.createComponent(App);
    await autenticarPelaTela(fixture);

    const elemento = fixture.nativeElement as HTMLElement;
    const casca = elemento.querySelector('hcorr-cabecalho')?.parentElement as HTMLElement;
    const filhos = [...casca.children].map((filho) => filho.tagName.toLowerCase());
    expect(filhos.slice(0, 2)).toEqual(['hcorr-cabecalho', 'hcorr-barra-de-abas']);

    const area = casca.children[2] as HTMLElement;
    expect(area.querySelector('hcorr-menu-lateral')).toBeTruthy();
    expect(area.querySelector('main')).toBeTruthy();
    expect(elemento.querySelector('header')?.textContent).toContain('HCorr');
  });

  it('após autenticar deve mostrar o menu e o botão do usuário no cabeçalho', async () => {
    const fixture = TestBed.createComponent(App);
    await autenticarPelaTela(fixture);

    const elemento = fixture.nativeElement as HTMLElement;
    expect(elemento.querySelector('label[for="senha"]')).toBeNull();
    expect(elemento.querySelector(SELETOR_DO_MENU)).toBeTruthy();
    expect(elemento.querySelector('header button[aria-label="Dados do usuário"]')).toBeTruthy();
  });

  it('deve abrir a aba Início logo após autenticar', async () => {
    const fixture = TestBed.createComponent(App);
    const servicoDeAbas = TestBed.inject(ServicoDeAbas);

    await autenticarPelaTela(fixture);
    await aguardar(fixture, () => servicoDeAbas.abas().length === 1);

    const elemento = fixture.nativeElement as HTMLElement;
    expect(elemento.querySelector('nav[aria-label="Abas abertas"]')?.textContent).toContain(
      'Início',
    );
    expect(elemento.querySelector('main')?.textContent).toContain('CRM para corretoras');
    expect(elemento.querySelector('button[aria-label="Fechar aba Início"]')).toBeNull();
    expect(elemento.querySelector(SELETOR_DO_MENU)?.textContent).not.toContain('Início');
  });

  it('sair deve voltar para o login e descartar as abas abertas', async () => {
    const fixture = TestBed.createComponent(App);
    const servicoDeAbas = TestBed.inject(ServicoDeAbas);

    await autenticarPelaTela(fixture);
    await aguardar(fixture, () => servicoDeAbas.abas().length === 1);

    const elemento = fixture.nativeElement as HTMLElement;
    (elemento.querySelector('button[aria-label="Dados do usuário"]') as HTMLButtonElement).click();
    await fixture.whenStable();

    const botaoSair = [...elemento.querySelectorAll('#painel-do-usuario button')].find((botao) =>
      botao.textContent?.includes('Sair'),
    ) as HTMLButtonElement;
    botaoSair.click();
    await fixture.whenStable();

    expect(servicoDeAbas.abas()).toEqual([]);
    expect(elemento.querySelector('label[for="senha"]')).toBeTruthy();
    expect(elemento.querySelector(SELETOR_DO_MENU)).toBeNull();
  });
});
