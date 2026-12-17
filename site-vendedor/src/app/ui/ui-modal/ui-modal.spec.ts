import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { UiModal } from './ui-modal';

@Component({
  imports: [UiModal],
  template: `
    <hcorr-ui-modal titulo="Sessão expirada" [fechavel]="fechavel()" (fechar)="fechou = fechou + 1">
      <button type="button" id="primeiro">Primeiro</button>
      <button type="button" id="ultimo">Último</button>
    </hcorr-ui-modal>
  `,
})
class Hospedeiro {
  readonly fechavel = signal(true);
  fechou = 0;
}

describe('UiModal', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Hospedeiro] }).compileComponents();
  });

  it('deve ser um dialog acessível com o título ligado por aria-labelledby', async () => {
    const fixture = TestBed.createComponent(Hospedeiro);
    await fixture.whenStable();

    const elemento = fixture.nativeElement as HTMLElement;
    const dialogo = elemento.querySelector('[role="dialog"]');
    expect(dialogo?.getAttribute('aria-modal')).toBe('true');

    const idDoTitulo = dialogo?.getAttribute('aria-labelledby');
    expect(idDoTitulo).toBeTruthy();
    expect(elemento.querySelector(`#${idDoTitulo}`)?.textContent).toContain('Sessão expirada');
  });

  it('deve prender o foco dentro do modal ao abrir', async () => {
    const fixture = TestBed.createComponent(Hospedeiro);
    await fixture.whenStable();

    const elemento = fixture.nativeElement as HTMLElement;
    const dialogo = elemento.querySelector('[role="dialog"]') as HTMLElement;
    expect(dialogo.contains(document.activeElement)).toBe(true);
  });

  it('sem botão de fechar o foco deve ir para o primeiro elemento do conteúdo', async () => {
    const fixture = TestBed.createComponent(Hospedeiro);
    fixture.componentInstance.fechavel.set(false);
    await fixture.whenStable();

    const elemento = fixture.nativeElement as HTMLElement;
    expect(document.activeElement).toBe(elemento.querySelector('#primeiro'));
  });

  it('Esc deve emitir fechar quando o modal é fechável', async () => {
    const fixture = TestBed.createComponent(Hospedeiro);
    await fixture.whenStable();

    const elemento = fixture.nativeElement as HTMLElement;
    elemento
      .querySelector('hcorr-ui-modal')
      ?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await fixture.whenStable();

    expect(fixture.componentInstance.fechou).toBe(1);
  });

  it('Esc não deve fechar quando fechavel é falso, e o botão de fechar não aparece', async () => {
    const fixture = TestBed.createComponent(Hospedeiro);
    fixture.componentInstance.fechavel.set(false);
    await fixture.whenStable();

    const elemento = fixture.nativeElement as HTMLElement;
    expect(elemento.querySelector('button[aria-label="Fechar"]')).toBeNull();

    elemento
      .querySelector('hcorr-ui-modal')
      ?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await fixture.whenStable();

    expect(fixture.componentInstance.fechou).toBe(0);
  });

  it('Tab no último elemento deve voltar para o primeiro', async () => {
    const fixture = TestBed.createComponent(Hospedeiro);
    fixture.componentInstance.fechavel.set(false);
    await fixture.whenStable();

    const elemento = fixture.nativeElement as HTMLElement;
    const primeiro = elemento.querySelector('#primeiro') as HTMLButtonElement;
    const ultimo = elemento.querySelector('#ultimo') as HTMLButtonElement;

    ultimo.focus();
    elemento
      .querySelector('hcorr-ui-modal')
      ?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
    await fixture.whenStable();

    expect(document.activeElement).toBe(primeiro);
  });
});
