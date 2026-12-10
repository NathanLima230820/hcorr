import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { App } from './app';
import { ServicoDeAbas } from './core/abas/servico-de-abas';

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

  it('sem sessão deve mostrar a tela de login e nenhuma aba', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();

    const elemento = fixture.nativeElement as HTMLElement;
    expect(elemento.querySelector('label[for="senha"]')).toBeTruthy();
    expect(elemento.querySelector(SELETOR_DO_MENU)).toBeNull();
    expect(elemento.querySelector('nav[aria-label="Abas abertas"]')).toBeNull();
  });

  it('após autenticar deve mostrar o menu e o nome do usuário no cabeçalho', async () => {
    const fixture = TestBed.createComponent(App);
    await autenticarPelaTela(fixture);

    const elemento = fixture.nativeElement as HTMLElement;
    expect(elemento.querySelector('label[for="senha"]')).toBeNull();
    expect(elemento.querySelector(SELETOR_DO_MENU)).toBeTruthy();
    expect(elemento.querySelector('header')?.textContent).toContain('Administrador');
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
  });

  it('sair deve voltar para o login e descartar as abas abertas', async () => {
    const fixture = TestBed.createComponent(App);
    const servicoDeAbas = TestBed.inject(ServicoDeAbas);

    await autenticarPelaTela(fixture);
    await aguardar(fixture, () => servicoDeAbas.abas().length === 1);

    const elemento = fixture.nativeElement as HTMLElement;
    const botaoSair = [...elemento.querySelectorAll('header button')].find((botao) =>
      botao.textContent?.includes('Sair'),
    ) as HTMLButtonElement;
    botaoSair.click();
    await fixture.whenStable();

    expect(servicoDeAbas.abas()).toEqual([]);
    expect(elemento.querySelector('label[for="senha"]')).toBeTruthy();
    expect(elemento.querySelector(SELETOR_DO_MENU)).toBeNull();
  });
});
