import { HttpClient } from '@angular/common/http';
import { computed, inject, Service, signal } from '@angular/core';

import { hcorr, version } from '../../../../package.json';
import { apiAtende } from './semver';

const VERSAO_INDISPONIVEL = 'indisponível';

interface RespostaDeStatus {
  readonly versao: string;
}

@Service()
export class ServicoDeVersao {
  private readonly httpClient = inject(HttpClient);
  private consultando = false;

  private readonly versaoAtualDaApi = signal<string | null>(null);

  readonly apiMinima = hcorr.apiMinima;
  readonly versaoDaApi = this.versaoAtualDaApi.asReadonly();
  readonly versaoDoFrontend = version;

  readonly incompativel = computed(() => {
    const versaoDaApi = this.versaoAtualDaApi();
    return versaoDaApi !== null && apiAtende(versaoDaApi, this.apiMinima) === false;
  });

  readonly majorExigido = Number(hcorr.apiMinima.split('.')[0]);

  carregar(): void {
    if (this.consultando || this.versaoAtualDaApi() !== null) {
      return;
    }

    this.consultando = true;
    this.httpClient.get<RespostaDeStatus>('/status').subscribe({
      next: (status) => {
        this.registrar(status.versao);
        this.consultando = false;
      },
      error: () => {
        if (this.versaoAtualDaApi() === null) {
          this.versaoAtualDaApi.set(VERSAO_INDISPONIVEL);
        }
        this.consultando = false;
      },
    });
  }

  registrar(versaoDaApi: string | null): void {
    if (versaoDaApi && versaoDaApi !== this.versaoAtualDaApi()) {
      this.versaoAtualDaApi.set(versaoDaApi);
    }
  }
}
