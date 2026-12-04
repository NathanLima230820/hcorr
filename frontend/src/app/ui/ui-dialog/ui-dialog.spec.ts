import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { UiDialog } from './ui-dialog';

@Component({
  imports: [UiDialog],
  template: `
    <hcorr-ui-dialog
      mensagem="Excluir o usuário Mariana Souza?"
      titulo="Excluir usuário"
      textoDeConfirmacao="Excluir"
      [destrutivo]="true"
      (cancelar)="cancelou = cancelou + 1"
      (confirmar)="confirmou = confirmou + 1"
    />
  `,
})
class Hospedeiro {
  cancelou = 0;
  confirmou = 0;
}

describe('UiDialog', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Hospedeiro] }).compileComponents();
  });

  function botao(elemento: HTMLElement, texto: string): HTMLButtonElement {
    return [...elemento.querySelectorAll('button')].find((item) =>
      item.textContent?.includes(texto),
    ) as HTMLButtonElement;
  }

  it('deve exibir título e mensagem dentro de um dialog acessível', async () => {
    const fixture = TestBed.createComponent(Hospedeiro);
    await fixture.whenStable();

    const elemento = fixture.nativeElement as HTMLElement;
    expect(elemento.querySelector('[role="dialog"]')).toBeTruthy();
    expect(elemento.textContent).toContain('Excluir usuário');
    expect(elemento.textContent).toContain('Excluir o usuário Mariana Souza?');
  });

  it('deve usar o texto de confirmação informado', async () => {
    const fixture = TestBed.createComponent(Hospedeiro);
    await fixture.whenStable();

    const elemento = fixture.nativeElement as HTMLElement;
    expect(botao(elemento, 'Excluir')).toBeTruthy();
    expect(botao(elemento, 'Cancelar')).toBeTruthy();
  });

  it('confirmar deve emitir confirmar', async () => {
    const fixture = TestBed.createComponent(Hospedeiro);
    await fixture.whenStable();

    botao(fixture.nativeElement as HTMLElement, 'Excluir').click();
    await fixture.whenStable();

    expect(fixture.componentInstance.confirmou).toBe(1);
    expect(fixture.componentInstance.cancelou).toBe(0);
  });

  it('cancelar deve emitir cancelar', async () => {
    const fixture = TestBed.createComponent(Hospedeiro);
    await fixture.whenStable();

    botao(fixture.nativeElement as HTMLElement, 'Cancelar').click();
    await fixture.whenStable();

    expect(fixture.componentInstance.cancelou).toBe(1);
    expect(fixture.componentInstance.confirmou).toBe(0);
  });

  it('Esc deve cancelar, nunca confirmar', async () => {
    const fixture = TestBed.createComponent(Hospedeiro);
    await fixture.whenStable();

    const elemento = fixture.nativeElement as HTMLElement;
    elemento
      .querySelector('hcorr-ui-modal')
      ?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await fixture.whenStable();

    expect(fixture.componentInstance.cancelou).toBe(1);
    expect(fixture.componentInstance.confirmou).toBe(0);
  });
});
