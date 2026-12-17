import { HttpClient } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { Configuracao } from './configuracao';

@Service()
export class ServicoDeConfiguracao {
  private readonly configuracaoCarregada = signal<Configuracao | null>(null);
  private readonly httpClient = inject(HttpClient);

  get endpoint(): string {
    const configuracao = this.configuracaoCarregada();
    if (!configuracao) {
      throw new Error('A configuração do aplicativo não foi carregada!');
    }
    return configuracao.endpoint;
  }

  async carregar(): Promise<void> {
    const configuracao = await firstValueFrom(this.httpClient.get<Configuracao>('config.json'));
    this.configuracaoCarregada.set(configuracao);
  }
}
