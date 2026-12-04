import { Service, signal } from '@angular/core';

@Service()
export class ServicoDeReautenticacao {
  private concluir: (() => void) | null = null;
  private pendencia: Promise<void> | null = null;
  private rejeitar: ((motivo: Error) => void) | null = null;

  private readonly solicitada = signal(false);

  readonly estaSolicitada = this.solicitada.asReadonly();

  solicitar(): Promise<void> {
    if (!this.pendencia) {
      this.pendencia = new Promise<void>((concluir, rejeitar) => {
        this.concluir = concluir;
        this.rejeitar = rejeitar;
      });
      this.solicitada.set(true);
    }

    return this.pendencia;
  }

  reautenticou(): void {
    const concluir = this.concluir;
    this.encerrar();
    concluir?.();
  }

  desistiu(): void {
    const rejeitar = this.rejeitar;
    this.encerrar();
    rejeitar?.(new Error('Sessão encerrada!'));
  }

  private encerrar(): void {
    this.concluir = null;
    this.pendencia = null;
    this.rejeitar = null;
    this.solicitada.set(false);
  }
}
