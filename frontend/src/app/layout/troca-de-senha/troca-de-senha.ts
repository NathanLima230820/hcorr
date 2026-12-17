import { Component, inject, signal } from '@angular/core';
import { form, FormField, maxLength } from '@angular/forms/signals';

import { ServicoDeAutenticacao } from '../../core/autenticacao/servico-de-autenticacao';
import { ServicoDeAvisos } from '../../core/avisos/servico-de-avisos';
import { UiModal } from '../../ui/ui-modal/ui-modal';

const CONFIRMACAO_DIFERENTE = 'A confirmação não confere com a nova senha!';
const IGUAL_A_ATUAL = 'A nova senha deve ser diferente da atual!';
const NOVA_OBRIGATORIA = 'Informe a nova senha!';
const SENHA_ATUAL_OBRIGATORIA = 'Informe a senha atual!';
const TAMANHO_DA_SENHA = 'A nova senha deve ter de 6 a 60 caracteres!';

@Component({
  imports: [FormField, UiModal],
  selector: 'hcorr-troca-de-senha',
  templateUrl: './troca-de-senha.html',
})
export class TrocaDeSenha {
  private readonly servicoDeAutenticacao = inject(ServicoDeAutenticacao);
  private readonly servicoDeAvisos = inject(ServicoDeAvisos);

  protected readonly dados = signal({ confirmacao: '', novaSenha: '', senhaAtual: '' });
  protected readonly formulario = form(this.dados, (caminho) => {
    maxLength(caminho.confirmacao, 60);
    maxLength(caminho.novaSenha, 60);
  });

  protected readonly erro = signal<string | null>(null);
  protected readonly gravando = signal(false);

  protected async enviar(evento: Event): Promise<void> {
    evento.preventDefault();
    this.erro.set(null);

    const problema = this.criticar();
    if (problema) {
      this.erro.set(problema);
      return;
    }

    const { novaSenha, senhaAtual } = this.dados();
    this.gravando.set(true);
    try {
      await this.servicoDeAutenticacao.trocarSenha({ novaSenha, senhaAtual });
      this.servicoDeAvisos.sucesso('Senha alterada com sucesso!');
    } catch (falha) {
      this.erro.set(falha instanceof Error ? falha.message : 'Não foi possível trocar a senha!');
    } finally {
      this.gravando.set(false);
    }
  }

  private criticar(): string | null {
    const { confirmacao, novaSenha, senhaAtual } = this.dados();

    if (!senhaAtual) {
      return SENHA_ATUAL_OBRIGATORIA;
    }

    if (!novaSenha) {
      return NOVA_OBRIGATORIA;
    }

    if (novaSenha.length < 6 || novaSenha.length > 60) {
      return TAMANHO_DA_SENHA;
    }

    if (novaSenha === senhaAtual) {
      return IGUAL_A_ATUAL;
    }

    if (confirmacao !== novaSenha) {
      return CONFIRMACAO_DIFERENTE;
    }

    return null;
  }
}
