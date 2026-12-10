import { Component, DestroyRef, effect, inject, input, output } from '@angular/core';

import { UiIcone } from '../ui-icone/ui-icone';
import { Aviso } from './aviso';

interface Contagem {
  inicio: number;
  restante: number;
  temporizador: ReturnType<typeof setTimeout> | null;
}

@Component({
  imports: [UiIcone],
  selector: 'hcorr-ui-toast',
  templateUrl: './ui-toast.html',
})
export class UiToast {
  readonly avisos = input.required<readonly Aviso[]>();
  readonly duracaoMs = input(5000);

  readonly fechar = output<number>();

  private readonly contagens = new Map<number, Contagem>();
  private pausado = false;

  constructor() {
    effect(() => this.sincronizar(this.avisos()));
    inject(DestroyRef).onDestroy(() => {
      for (const contagem of this.contagens.values()) {
        this.parar(contagem);
      }
      this.contagens.clear();
    });
  }

  protected pausar(): void {
    if (this.pausado) {
      return;
    }
    this.pausado = true;
    const agora = Date.now();
    for (const contagem of this.contagens.values()) {
      this.parar(contagem);
      contagem.restante = Math.max(0, contagem.restante - (agora - contagem.inicio));
    }
  }

  protected retomar(): void {
    if (!this.pausado) {
      return;
    }
    this.pausado = false;
    for (const [id, contagem] of this.contagens) {
      this.iniciar(id, contagem);
    }
  }

  private sincronizar(avisos: readonly Aviso[]): void {
    const ids = new Set(avisos.map((aviso) => aviso.id));

    for (const [id, contagem] of this.contagens) {
      if (!ids.has(id)) {
        this.parar(contagem);
        this.contagens.delete(id);
      }
    }

    for (const aviso of avisos) {
      if (!this.contagens.has(aviso.id)) {
        const contagem: Contagem = { inicio: 0, restante: this.duracaoMs(), temporizador: null };
        this.contagens.set(aviso.id, contagem);
        if (!this.pausado) {
          this.iniciar(aviso.id, contagem);
        }
      }
    }
  }

  private iniciar(id: number, contagem: Contagem): void {
    contagem.inicio = Date.now();
    contagem.temporizador = setTimeout(() => this.fechar.emit(id), contagem.restante);
  }

  private parar(contagem: Contagem): void {
    if (contagem.temporizador !== null) {
      clearTimeout(contagem.temporizador);
      contagem.temporizador = null;
    }
  }
}
