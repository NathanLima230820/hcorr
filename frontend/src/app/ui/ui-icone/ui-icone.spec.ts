import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { TomDoIcone } from './icone';
import { UiIcone } from './ui-icone';

@Component({
  imports: [UiIcone],
  template: `
    <button type="button" class="text-white">
      <hcorr-ui-icone nome="novo" [tom]="tom()" />
    </button>
  `,
})
class Hospedeiro {
  readonly tom = signal<TomDoIcone>('herdado');
}

@Component({
  imports: [UiIcone],
  template: '<hcorr-ui-icone nome="sim" rotulo="Sim" tom="sucesso" />',
})
class HospedeiroComRotulo {}

describe('UiIcone', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Hospedeiro, HospedeiroComRotulo],
    }).compileComponents();
  });

  it('deve renderizar o svg do ícone pedido', async () => {
    const fixture = TestBed.createComponent(Hospedeiro);
    await fixture.whenStable();

    expect((fixture.nativeElement as HTMLElement).querySelector('svg')).toBeTruthy();
  });

  it('por padrão não deve aplicar cor, para herdar a do elemento pai', async () => {
    const fixture = TestBed.createComponent(Hospedeiro);
    await fixture.whenStable();

    const icone = (fixture.nativeElement as HTMLElement).querySelector(
      'hcorr-ui-icone',
    ) as HTMLElement;
    expect(icone.className).toBe('inline-flex');
    expect(icone.className).not.toContain('text-');
  });

  it('com tom explícito deve aplicar a classe de cor', async () => {
    const fixture = TestBed.createComponent(Hospedeiro);
    fixture.componentInstance.tom.set('perigo');
    await fixture.whenStable();

    const icone = (fixture.nativeElement as HTMLElement).querySelector(
      'hcorr-ui-icone',
    ) as HTMLElement;
    expect(icone.className).toContain('text-red-700');
  });

  it('ícone decorativo deve sair escondido do leitor de tela', async () => {
    const fixture = TestBed.createComponent(Hospedeiro);
    await fixture.whenStable();

    const icone = (fixture.nativeElement as HTMLElement).querySelector(
      'hcorr-ui-icone',
    ) as HTMLElement;
    expect(icone.getAttribute('aria-hidden')).toBe('true');
    expect(icone.getAttribute('role')).toBeNull();
  });

  it('ícone com rótulo deve virar imagem com nome acessível', async () => {
    const fixture = TestBed.createComponent(HospedeiroComRotulo);
    await fixture.whenStable();

    const icone = (fixture.nativeElement as HTMLElement).querySelector(
      'hcorr-ui-icone',
    ) as HTMLElement;
    expect(icone.getAttribute('role')).toBe('img');
    expect(icone.getAttribute('aria-label')).toBe('Sim');
    expect(icone.getAttribute('aria-hidden')).toBeNull();
  });
});
