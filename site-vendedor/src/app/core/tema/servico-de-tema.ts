import { DOCUMENT } from '@angular/common';
import { computed, effect, inject, Service, signal } from '@angular/core';

export type Tema = 'claro' | 'escuro';

export const CHAVE_DO_TEMA = 'hcorr.tema';

@Service()
export class ServicoDeTema {
  private readonly documento = inject(DOCUMENT);
  private readonly janela = this.documento.defaultView;

  private readonly escolhido = signal<Tema | null>(this.lerEscolha());
  private readonly doSistema = signal<Tema>(this.lerDoSistema());

  readonly tema = computed<Tema>(() => this.escolhido() ?? this.doSistema());
  readonly escuro = computed(() => this.tema() === 'escuro');

  constructor() {
    this.janela
      ?.matchMedia?.('(prefers-color-scheme: dark)')
      ?.addEventListener?.('change', (evento) =>
        this.doSistema.set(evento.matches ? 'escuro' : 'claro'),
      );

    effect(() => {
      this.documento.documentElement.classList.toggle('dark', this.escuro());
    });
  }

  alternar(): void {
    this.escolher(this.escuro() ? 'claro' : 'escuro');
  }

  escolher(tema: Tema): void {
    this.escolhido.set(tema);
    try {
      this.janela?.localStorage.setItem(CHAVE_DO_TEMA, tema);
    } catch {
      return;
    }
  }

  private lerEscolha(): Tema | null {
    try {
      const salvo = this.janela?.localStorage.getItem(CHAVE_DO_TEMA);
      return salvo === 'claro' || salvo === 'escuro' ? salvo : null;
    } catch {
      return null;
    }
  }

  private lerDoSistema(): Tema {
    return this.janela?.matchMedia?.('(prefers-color-scheme: dark)')?.matches ? 'escuro' : 'claro';
  }
}
