import { DOCUMENT } from '@angular/common';
import { Component, inject } from '@angular/core';

import { ServicoDeVersao } from '../../core/sistema/servico-de-versao';

@Component({
  selector: 'hcorr-versao-incompativel',
  template: `
    <main class="flex min-h-screen items-center justify-center bg-fundo p-4">
      <section
        class="max-w-lg rounded-lg border border-alerta-borda bg-superficie p-6 shadow-sm"
        role="alert"
        aria-labelledby="titulo-da-versao"
      >
        <h1 id="titulo-da-versao" class="text-lg font-semibold text-texto">Versão incompatível</h1>
        <p class="mt-3 text-sm text-texto-medio">
          Esta tela ({{ servicoDeVersao.versaoDoFrontend }}) precisa da API
          {{ servicoDeVersao.apiMinima }} ou mais nova da série {{ servicoDeVersao.majorExigido }},
          mas o servidor está na {{ servicoDeVersao.versaoDaApi() }}. Atualize a página ou avise o
          suporte!
        </p>
        <div class="mt-6 flex justify-end">
          <button
            type="button"
            class="rounded bg-sky-700 px-4 py-2 text-sm font-medium text-white hover:bg-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
            (click)="atualizar()"
          >
            Atualizar a página
          </button>
        </div>
      </section>
    </main>
  `,
})
export class VersaoIncompativel {
  private readonly documento = inject(DOCUMENT);

  protected readonly servicoDeVersao = inject(ServicoDeVersao);

  protected atualizar(): void {
    this.documento.location.reload();
  }
}
