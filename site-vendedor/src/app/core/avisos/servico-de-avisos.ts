import { Service, signal } from '@angular/core';

import { Aviso, TipoDeAviso } from '../../ui/ui-toast/aviso';

export const LIMITE_DE_AVISOS = 5;

@Service()
export class ServicoDeAvisos {
  private proximoId = 1;

  private readonly abertos = signal<readonly Aviso[]>([]);

  readonly avisos = this.abertos.asReadonly();

  sucesso(mensagem: string): void {
    this.adicionar(mensagem, 'sucesso');
  }

  erro(mensagem: string): void {
    this.adicionar(mensagem, 'erro');
  }

  fechar(id: number): void {
    this.abertos.update((avisos) => avisos.filter((aviso) => aviso.id !== id));
  }

  private adicionar(mensagem: string, tipo: TipoDeAviso): void {
    const aviso: Aviso = { id: this.proximoId++, mensagem, tipo };
    this.abertos.update((avisos) => [...avisos, aviso].slice(-LIMITE_DE_AVISOS));
  }
}
