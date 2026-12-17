import { HttpClient } from '@angular/common/http';
import { computed, inject, Service, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { expiracaoDe } from './leitor-de-token';
import { Credencial, Sessao, TrocaDeSenha } from './sessao';

const INTERVALO_DO_RELOGIO_MS = 30_000;
const MINUTOS_DE_AVISO = 5;

@Service()
export class ServicoDeAutenticacao {
  private readonly httpClient = inject(HttpClient);
  private readonly instante = signal(Date.now());
  private readonly sessaoAtual = signal<Sessao | null>(null);
  private relogio: ReturnType<typeof setInterval> | null = null;

  readonly sessao = this.sessaoAtual.asReadonly();
  readonly estaAutenticado = computed(() => this.sessaoAtual() !== null);
  readonly trocaDeSenhaPendente = computed(() => this.sessaoAtual()?.trocarSenha === true);

  readonly expiracao = computed(() => {
    const sessao = this.sessaoAtual();
    return sessao ? expiracaoDe(sessao.token) : null;
  });

  readonly minutosParaExpirar = computed(() => {
    const expiracao = this.expiracao();
    if (!expiracao) {
      return null;
    }
    return Math.max(0, Math.ceil((expiracao.getTime() - this.instante()) / 60_000));
  });

  readonly expiraEmBreve = computed(() => {
    const minutos = this.minutosParaExpirar();
    return minutos !== null && minutos <= MINUTOS_DE_AVISO;
  });

  async entrar(credencial: Credencial): Promise<void> {
    const sessao = await firstValueFrom(
      this.httpClient.post<Sessao>('/autenticacao/login', credencial),
    );
    this.sessaoAtual.set(sessao);
    this.iniciarRelogio();
  }

  async trocarSenha(troca: TrocaDeSenha): Promise<void> {
    await firstValueFrom(this.httpClient.post<void>('/autenticacao/trocar-senha', troca));
    this.sessaoAtual.update((sessao) => (sessao ? { ...sessao, trocarSenha: false } : sessao));
  }

  sair(): void {
    this.sessaoAtual.set(null);
    this.pararRelogio();
  }

  tokenAtual(): string | null {
    return this.sessaoAtual()?.token ?? null;
  }

  private iniciarRelogio(): void {
    this.instante.set(Date.now());
    if (this.relogio !== null) {
      return;
    }
    this.relogio = setInterval(() => this.instante.set(Date.now()), INTERVALO_DO_RELOGIO_MS);
  }

  private pararRelogio(): void {
    if (this.relogio !== null) {
      clearInterval(this.relogio);
      this.relogio = null;
    }
  }
}
