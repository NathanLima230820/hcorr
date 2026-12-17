import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Aviso } from './aviso';
import { UiToast } from './ui-toast';

@Component({
  imports: [UiToast],
  template: '<hcorr-ui-toast [avisos]="avisos()" (fechar)="fechar($event)" />',
})
class Hospedeiro {
  readonly avisos = signal<readonly Aviso[]>([]);

  fechar(id: number): void {
    this.avisos.update((avisos) => avisos.filter((aviso) => aviso.id !== id));
  }
}

describe('UiToast', () => {
  let fixture: ComponentFixture<Hospedeiro>;

  beforeEach(async () => {
    vi.useFakeTimers();
    await TestBed.configureTestingModule({ imports: [Hospedeiro] }).compileComponents();
    fixture = TestBed.createComponent(Hospedeiro);
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  function elemento(): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  function mostrar(...avisos: Aviso[]): void {
    fixture.componentInstance.avisos.set(avisos);
    fixture.detectChanges();
  }

  function itens(): HTMLElement[] {
    return [...elemento().querySelectorAll<HTMLElement>('[role="status"], [role="alert"]')];
  }

  function passar(ms: number): void {
    vi.advanceTimersByTime(ms);
    fixture.detectChanges();
  }

  it('deve ficar no meio embaixo, acima de tudo, numa região que o leitor de tela anuncia', () => {
    const regiao = elemento().querySelector('[aria-live="polite"]') as HTMLElement;

    expect(regiao.className).toContain('bottom-4');
    expect(regiao.className).toContain('items-center');
    expect(regiao.style.zIndex).toBe('var(--z-toast)');
  });

  it('sucesso deve sair como status e erro como alert', () => {
    mostrar(
      { id: 1, mensagem: 'Plano salvo com sucesso!', tipo: 'sucesso' },
      { id: 2, mensagem: 'Falhou!', tipo: 'erro' },
    );

    expect(itens().map((item) => item.getAttribute('role'))).toEqual(['status', 'alert']);
    expect(elemento().textContent).toContain('Plano salvo com sucesso!');
  });

  it('deve sumir sozinho depois de 5 segundos', () => {
    mostrar({ id: 1, mensagem: 'Salvo!', tipo: 'sucesso' });

    passar(4999);
    expect(itens()).toHaveLength(1);

    passar(1);
    expect(itens()).toHaveLength(0);
  });

  it('o × deve fechar na hora', () => {
    mostrar({ id: 1, mensagem: 'Salvo!', tipo: 'sucesso' });

    (elemento().querySelector('button[aria-label="Fechar aviso"]') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(itens()).toHaveLength(0);
  });

  it('mouse em cima deve pausar a contagem e sair deve retomar do ponto em que parou', () => {
    mostrar({ id: 1, mensagem: 'Salvo!', tipo: 'sucesso' });
    passar(3000);

    itens()[0].dispatchEvent(new MouseEvent('mouseenter'));
    passar(10000);
    expect(itens()).toHaveLength(1);

    itens()[0].dispatchEvent(new MouseEvent('mouseleave'));
    passar(1999);
    expect(itens()).toHaveLength(1);
    passar(1);
    expect(itens()).toHaveLength(0);
  });

  it('cada aviso deve contar o próprio tempo', () => {
    mostrar({ id: 1, mensagem: 'Primeiro!', tipo: 'sucesso' });
    passar(3000);
    mostrar(
      { id: 1, mensagem: 'Primeiro!', tipo: 'sucesso' },
      { id: 2, mensagem: 'Segundo!', tipo: 'sucesso' },
    );

    passar(2000);
    expect(itens().map((item) => item.textContent?.trim())).toEqual([
      expect.stringContaining('Segundo!'),
    ]);
  });
});
