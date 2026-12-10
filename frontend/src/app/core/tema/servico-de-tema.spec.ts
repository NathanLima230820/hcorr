import { TestBed } from '@angular/core/testing';

import { CHAVE_DO_TEMA, ServicoDeTema } from './servico-de-tema';

describe('ServicoDeTema', () => {
  afterEach(() => {
    localStorage.removeItem(CHAVE_DO_TEMA);
    document.documentElement.classList.remove('dark');
  });

  function criar(): ServicoDeTema {
    const servico = TestBed.inject(ServicoDeTema);
    TestBed.tick();
    return servico;
  }

  it('sem escolha salva deve seguir o sistema, que no teste é claro', () => {
    const servico = criar();

    expect(servico.tema()).toBe('claro');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('alternar deve ligar o escuro no html e salvar a escolha', () => {
    const servico = criar();

    servico.alternar();
    TestBed.tick();

    expect(servico.escuro()).toBe(true);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem(CHAVE_DO_TEMA)).toBe('escuro');

    servico.alternar();
    TestBed.tick();

    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(localStorage.getItem(CHAVE_DO_TEMA)).toBe('claro');
  });

  it('escolha salva antes deve valer ao abrir', () => {
    localStorage.setItem(CHAVE_DO_TEMA, 'escuro');

    const servico = criar();

    expect(servico.tema()).toBe('escuro');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('valor estranho salvo deve ser ignorado', () => {
    localStorage.setItem(CHAVE_DO_TEMA, 'roxo');

    expect(criar().tema()).toBe('claro');
  });
});
