import { Component, inject, output, signal } from '@angular/core';
import { form, FormField, required } from '@angular/forms/signals';

import { ServicoDeAutenticacao } from '../../core/autenticacao/servico-de-autenticacao';
import { ServicoDeReautenticacao } from '../../core/autenticacao/servico-de-reautenticacao';
import { UiModal } from '../../ui/ui-modal/ui-modal';

@Component({
  imports: [FormField, UiModal],
  selector: 'hcorr-reautenticacao',
  templateUrl: './reautenticacao.html',
})
export class Reautenticacao {
  private readonly servicoDeReautenticacao = inject(ServicoDeReautenticacao);

  protected readonly servicoDeAutenticacao = inject(ServicoDeAutenticacao);

  protected readonly dados = signal({ senha: '' });
  protected readonly formulario = form(this.dados, (caminho) => {
    required(caminho.senha);
  });

  protected readonly entrando = signal(false);
  protected readonly erro = signal<string | null>(null);

  readonly sair = output<void>();

  protected async enviar(evento: Event): Promise<void> {
    evento.preventDefault();

    this.formulario().markAsTouched();
    this.erro.set(null);

    const login = this.servicoDeAutenticacao.sessao()?.login;
    if (this.formulario().invalid() || !login) {
      return;
    }

    this.entrando.set(true);
    try {
      await this.servicoDeAutenticacao.entrar({ login, senha: this.dados().senha });
      this.dados.set({ senha: '' });
      this.servicoDeReautenticacao.reautenticou();
    } catch (falha) {
      this.erro.set(falha instanceof Error ? falha.message : 'Não foi possível entrar!');
    } finally {
      this.entrando.set(false);
    }
  }
}
