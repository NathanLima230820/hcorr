import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { form, FormField, maxLength, required } from '@angular/forms/signals';
import { firstValueFrom } from 'rxjs';

import { ServicoDeAbas } from '../../../../core/abas/servico-de-abas';
import { somenteDigitos } from '../../../../shared/formatadores/cpf';
import { UsuarioRequisicao } from '../../models/usuario';
import { ServicoDeUsuarios } from '../../services/servico-de-usuarios';

const CPF_INVALIDO = 'O CPF deve ter 11 dígitos!';
const SENHA_CURTA = 'A senha deve ter no mínimo 6 caracteres!';
const SENHA_OBRIGATORIA = 'Informe a senha!';

@Component({
  imports: [FormField],
  selector: 'hcorr-cadastro-de-usuario',
  templateUrl: './cadastro-de-usuario.html',
})
export class CadastroDeUsuario implements OnInit {
  private readonly servicoDeAbas = inject(ServicoDeAbas);
  private readonly servicoDeUsuarios = inject(ServicoDeUsuarios);

  readonly aoSalvar = input<() => void>();
  readonly id = input<number>();
  readonly idDaAba = input.required<string>();

  protected readonly dados = signal({ ativo: true, cpf: '', login: '', nome: '', senha: '' });

  protected readonly formulario = form(this.dados, (caminho) => {
    required(caminho.login);
    maxLength(caminho.login, 50);
    required(caminho.nome);
    maxLength(caminho.nome, 120);
  });

  protected readonly alterarSenha = signal(false);
  protected readonly carregando = signal(false);
  protected readonly erro = signal<string | null>(null);
  protected readonly salvando = signal(false);

  protected readonly edicao = computed(() => this.id() !== undefined);
  protected readonly pedeSenha = computed(() => !this.edicao() || this.alterarSenha());

  ngOnInit(): void {
    const id = this.id();
    if (id === undefined) {
      return;
    }

    this.carregando.set(true);
    this.servicoDeUsuarios.editar(id).subscribe({
      next: (usuario) => {
        this.dados.set({
          ativo: usuario.ativo,
          cpf: usuario.cpf ?? '',
          login: usuario.login,
          nome: usuario.nome,
          senha: '',
        });
        this.carregando.set(false);
      },
      error: (falha: Error) => {
        this.erro.set(falha.message);
        this.carregando.set(false);
      },
    });
  }

  protected async enviar(evento: Event): Promise<void> {
    evento.preventDefault();

    this.formulario().markAsTouched();
    this.erro.set(null);

    if (this.formulario().invalid()) {
      return;
    }

    const problema = this.criticar();
    if (problema) {
      this.erro.set(problema);
      return;
    }

    this.salvando.set(true);
    try {
      const id = this.id();
      const requisicao = this.montarRequisicao();

      if (id === undefined) {
        await firstValueFrom(this.servicoDeUsuarios.criar(requisicao));
      } else {
        await firstValueFrom(this.servicoDeUsuarios.atualizar(id, requisicao));
      }

      this.aoSalvar()?.();
      this.servicoDeAbas.fechar(this.idDaAba());
    } catch (falha) {
      this.erro.set(falha instanceof Error ? falha.message : 'Não foi possível salvar!');
    } finally {
      this.salvando.set(false);
    }
  }

  protected cancelar(): void {
    this.servicoDeAbas.fechar(this.idDaAba());
  }

  private criticar(): string | null {
    const dados = this.dados();
    const cpf = somenteDigitos(dados.cpf);

    if (dados.cpf.trim() && cpf.length !== 11) {
      return CPF_INVALIDO;
    }

    if (this.pedeSenha()) {
      if (!dados.senha) {
        return SENHA_OBRIGATORIA;
      }
      if (dados.senha.length < 6) {
        return SENHA_CURTA;
      }
    }

    return null;
  }

  private montarRequisicao(): UsuarioRequisicao {
    const dados = this.dados();
    const cpf = somenteDigitos(dados.cpf);

    const requisicao: UsuarioRequisicao = {
      ativo: dados.ativo,
      cpf: cpf ? cpf : null,
      login: dados.login.trim(),
      nome: dados.nome.trim(),
    };

    return this.pedeSenha() ? { ...requisicao, senha: dados.senha } : requisicao;
  }
}
