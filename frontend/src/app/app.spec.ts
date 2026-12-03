import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { App } from './app';
import { CATALOGO_DE_ABAS } from './core/abas/catalogo-de-abas';
import { ServicoDeAbas } from './core/abas/servico-de-abas';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
  });

  it('deve renderizar o menu principal', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();

    const elemento = fixture.nativeElement as HTMLElement;
    expect(elemento.querySelector('nav[aria-label="Menu principal"]')).toBeTruthy();
  });

  it('deve renderizar a aba carregada sob demanda na barra e no conteúdo', async () => {
    const fixture = TestBed.createComponent(App);
    const servicoDeAbas = TestBed.inject(ServicoDeAbas);

    await servicoDeAbas.abrir(CATALOGO_DE_ABAS[0]);
    await fixture.whenStable();

    const elemento = fixture.nativeElement as HTMLElement;
    expect(servicoDeAbas.abas().length).toBe(1);
    expect(elemento.querySelector('nav[aria-label="Abas abertas"]')?.textContent).toContain(
      'Início',
    );
    expect(elemento.querySelector('main')?.textContent).toContain('CRM para corretoras');
  });
});
