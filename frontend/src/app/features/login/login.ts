import { Component, inject, output, signal } from '@angular/core';
import { form, FormField, maxLength, required } from '@angular/forms/signals';

import { ServicoDeAutenticacao } from '../../core/autenticacao/servico-de-autenticacao';

@Component({
  imports: [FormField],
  selector: 'hcorr-login',
  templateUrl: './login.html',
})
export class Login {
  private readonly servicoDeAutenticacao = inject(ServicoDeAutenticacao);

  protected readonly credencial = signal({ login: '', senha: '' });

  protected readonly formulario = form(this.credencial, (caminho) => {
    required(caminho.login);
    maxLength(caminho.login, 50);
    required(caminho.senha);
  });

  protected readonly entrando = signal(false);
  protected readonly erro = signal<string | null>(null);

  readonly autenticou = output<void>();

  protected async enviar(evento: Event): Promise<void> {
    evento.preventDefault();

    this.formulario().markAsTouched();
    this.erro.set(null);

    if (this.formulario().invalid()) {
      return;
    }

    this.entrando.set(true);
    try {
      await this.servicoDeAutenticacao.entrar(this.credencial());
      this.autenticou.emit();
    } catch (falha) {
      this.erro.set(falha instanceof Error ? falha.message : 'Não foi possível entrar!');
    } finally {
      this.entrando.set(false);
    }
  }
}
