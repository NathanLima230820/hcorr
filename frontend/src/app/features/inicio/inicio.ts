import { DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';

import { Status } from './models/status';
import { ServicoDeStatus } from './services/servico-de-status';

@Component({
  imports: [DatePipe],
  selector: 'hcorr-inicio',
  template: `
    <section class="mx-auto max-w-2xl rounded-lg border border-borda bg-superficie p-6 shadow-sm">
      <h2 class="text-xl font-semibold text-texto">HCorr</h2>
      <p class="mt-2 text-sm text-texto-suave">
        CRM para corretoras de plano de saúde. Escolha uma opção no menu para abrir uma aba.
      </p>

      <div class="mt-4 border-t border-borda pt-4" aria-live="polite">
        <h3 class="text-sm font-semibold text-texto-medio">Situação da API</h3>

        @if (carregando()) {
          <p class="mt-2 text-sm text-texto-suave">Consultando a API...</p>
        } @else if (erro(); as mensagem) {
          <p class="mt-2 text-sm text-erro" role="alert">{{ mensagem }}</p>
        } @else if (status(); as dados) {
          <dl class="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
            <dt class="text-texto-suave">Aplicação</dt>
            <dd class="text-texto">{{ dados.aplicacao }}</dd>
            <dt class="text-texto-suave">Versão</dt>
            <dd class="text-texto">{{ dados.versao }}</dd>
            <dt class="text-texto-suave">Perfil</dt>
            <dd class="text-texto">{{ dados.perfil }}</dd>
            <dt class="text-texto-suave">Consultada em</dt>
            <dd class="text-texto">{{ dados.instante | date: 'dd/MM/yyyy HH:mm:ss' }}</dd>
          </dl>
        }
      </div>
    </section>
  `,
})
export class Inicio implements OnInit {
  private readonly servicoDeStatus = inject(ServicoDeStatus);

  protected readonly carregando = signal(true);
  protected readonly erro = signal<string | null>(null);
  protected readonly status = signal<Status | null>(null);

  ngOnInit(): void {
    this.servicoDeStatus.consultar().subscribe({
      next: (status) => {
        this.status.set(status);
        this.carregando.set(false);
      },
      error: (falha: Error) => {
        this.erro.set(falha.message);
        this.carregando.set(false);
      },
    });
  }
}
