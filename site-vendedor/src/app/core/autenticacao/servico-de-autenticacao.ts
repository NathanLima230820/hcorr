import { HttpClient } from '@angular/common/http';
import { computed, inject, Service, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { Credencial, Sessao, TrocaDeSenha } from './sessao';

export const CAMINHO_DO_LOGIN = '/portal/autenticacao/login';

@Service()
export class ServicoDeAutenticacao {
  private readonly httpClient = inject(HttpClient);
  private readonly sessaoAtual = signal<Sessao | null>(null);

  readonly sessao = this.sessaoAtual.asReadonly();
  readonly estaAutenticado = computed(() => this.sessaoAtual() !== null);
  readonly trocaDeSenhaPendente = computed(() => this.sessaoAtual()?.trocarSenha === true);

  async entrar(credencial: Credencial): Promise<void> {
    const sessao = await firstValueFrom(this.httpClient.post<Sessao>(CAMINHO_DO_LOGIN, credencial));
    this.sessaoAtual.set(sessao);
  }

  async trocarSenha(troca: TrocaDeSenha): Promise<void> {
    await firstValueFrom(this.httpClient.post<void>('/autenticacao/trocar-senha', troca));
    this.sessaoAtual.update((sessao) => (sessao ? { ...sessao, trocarSenha: false } : sessao));
  }

  sair(): void {
    this.sessaoAtual.set(null);
  }

  tokenAtual(): string | null {
    return this.sessaoAtual()?.token ?? null;
  }
}
