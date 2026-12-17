import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { form, FormField, maxLength, required } from '@angular/forms/signals';
import { firstValueFrom, forkJoin, of } from 'rxjs';

import { ServicoDeAbas } from '../../../../core/abas/servico-de-abas';
import { ServicoDeAvisos } from '../../../../core/avisos/servico-de-avisos';
import { ServicoDePermissoes } from '../../../../core/permissoes/servico-de-permissoes';
import { mascararCpf, somenteDigitos } from '../../../../shared/formatadores/cpf';
import { UiDialog } from '../../../../ui/ui-dialog/ui-dialog';
import { UiModal } from '../../../../ui/ui-modal/ui-modal';
import { PerfilDaSelecao, UsuarioEdicao, UsuarioRequisicao } from '../../models/usuario';
import { ServicoDeUsuarios } from '../../services/servico-de-usuarios';

const CPF_INVALIDO = 'O CPF deve ter 11 dígitos!';
const PERFIL_OBRIGATORIO = 'Selecione o perfil de acesso!';
const SENHA_CURTA = 'A senha deve ter no mínimo 6 caracteres!';
const SENHA_OBRIGATORIA = 'Informe a senha!';

@Component({
  imports: [FormField, UiDialog, UiModal],
  selector: 'hcorr-cadastro-de-usuario',
  templateUrl: './cadastro-de-usuario.html',
})
export class CadastroDeUsuario implements OnInit {
  private readonly servicoDeAbas = inject(ServicoDeAbas);
  private readonly servicoDeAvisos = inject(ServicoDeAvisos);
  private readonly servicoDePermissoes = inject(ServicoDePermissoes);
  private readonly servicoDeUsuarios = inject(ServicoDeUsuarios);

  readonly aoSalvar = input<() => void>();
  readonly id = input<number>();
  readonly idDaAba = input.required<string>();

  protected readonly dados = signal({
    ativo: true,
    cpf: '',
    login: '',
    nome: '',
    perfilAcessoId: '',
    senha: '',
  });

  protected readonly formulario = form(this.dados, (caminho) => {
    required(caminho.login);
    maxLength(caminho.login, 50);
    required(caminho.nome);
    maxLength(caminho.nome, 120);
  });

  protected readonly administrador = signal(false);
  protected readonly alterarSenha = signal(false);
  protected readonly avisoDeVendedor = signal(false);
  protected readonly carregando = signal(true);
  protected readonly confirmandoRedefinicao = signal(false);
  protected readonly erro = signal<string | null>(null);
  protected readonly redefinindo = signal(false);
  protected readonly salvando = signal(false);
  protected readonly vendedor = signal(false);

  private readonly ativos = signal<PerfilDaSelecao[]>([]);
  private readonly perfilAtual = signal<PerfilDaSelecao | null>(null);

  protected readonly edicao = computed(() => this.id() !== undefined);
  protected readonly pedeSenha = computed(() => !this.edicao() || this.alterarSenha());
  protected readonly semPerfil = computed(() => this.dados().perfilAcessoId === '');

  private readonly temPermissao = computed(() =>
    this.servicoDePermissoes.pode('USUARIOS', this.edicao() ? 'ALTERACAO' : 'INCLUSAO'),
  );

  protected readonly podeSalvar = computed(() => this.temPermissao() && !this.vendedor());
  protected readonly podeRedefinirSenha = computed(() => this.temPermissao() && this.vendedor());

  protected readonly mensagemDeRedefinicao = computed(
    () =>
      `Voltar a senha de ${this.dados().nome} para a senha padrão? No próximo acesso, será preciso trocar a senha.`,
  );

  protected readonly titulo = computed(() => {
    if (!this.edicao()) {
      return 'Novo usuário';
    }
    return this.podeSalvar() ? 'Editar usuário' : 'Visualizar usuário';
  });

  protected readonly perfis = computed(() => {
    const ativos = this.ativos();
    const atual = this.perfilAtual();
    if (!atual || ativos.some((perfil) => perfil.id === atual.id)) {
      return ativos;
    }
    return [{ id: atual.id, nome: `${atual.nome} (inativo)` }, ...ativos];
  });

  ngOnInit(): void {
    const id = this.id();

    forkJoin({
      perfis: this.servicoDeUsuarios.perfis(),
      usuario: id === undefined ? of(null) : this.servicoDeUsuarios.editar(id),
    }).subscribe({
      next: ({ perfis, usuario }) => {
        this.ativos.set(perfis);
        if (usuario) {
          this.preencher(usuario);
        }
        this.carregando.set(false);
      },
      error: (falha: Error) => {
        this.erro.set(falha.message);
        this.carregando.set(false);
      },
    });
  }

  protected perfilSelecionadoEh(id: number): boolean {
    return this.dados().perfilAcessoId === String(id);
  }

  protected aoEscolherPerfil(evento: Event): void {
    const perfilAcessoId = (evento.target as HTMLSelectElement).value;
    this.dados.update((atuais) => ({ ...atuais, perfilAcessoId }));
  }

  protected async enviar(evento: Event): Promise<void> {
    evento.preventDefault();
    if (!this.podeSalvar()) {
      return;
    }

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
      this.servicoDeAvisos.sucesso('Usuário salvo com sucesso!');
      this.servicoDeAbas.fechar(this.idDaAba());
    } catch (falha) {
      this.erro.set(falha instanceof Error ? falha.message : 'Não foi possível salvar!');
    } finally {
      this.salvando.set(false);
    }
  }

  protected aoDigitarCpf(evento: Event): void {
    const campo = evento.target as HTMLInputElement;
    const cpf = mascararCpf(campo.value);
    campo.value = cpf;
    this.dados.update((atuais) => ({ ...atuais, cpf }));
  }

  protected cancelar(): void {
    this.servicoDeAbas.fechar(this.idDaAba());
  }

  protected async redefinirSenha(): Promise<void> {
    const id = this.id();
    this.confirmandoRedefinicao.set(false);
    if (id === undefined || !this.podeRedefinirSenha()) {
      return;
    }

    this.erro.set(null);
    this.redefinindo.set(true);
    try {
      await firstValueFrom(this.servicoDeUsuarios.redefinirSenha(id));
      this.servicoDeAvisos.sucesso('Senha redefinida com sucesso!');
    } catch (falha) {
      this.erro.set(falha instanceof Error ? falha.message : 'Não foi possível redefinir a senha!');
    } finally {
      this.redefinindo.set(false);
    }
  }

  private preencher(usuario: UsuarioEdicao): void {
    this.administrador.set(usuario.administrador);
    this.vendedor.set(usuario.vendedor);
    this.avisoDeVendedor.set(usuario.vendedor);
    if (usuario.perfilAcessoId !== null && usuario.perfilAcessoNome !== null) {
      this.perfilAtual.set({ id: usuario.perfilAcessoId, nome: usuario.perfilAcessoNome });
    }
    this.dados.set({
      ativo: usuario.ativo,
      cpf: mascararCpf(usuario.cpf ?? ''),
      login: usuario.login,
      nome: usuario.nome,
      perfilAcessoId: usuario.perfilAcessoId === null ? '' : String(usuario.perfilAcessoId),
      senha: '',
    });
  }

  private criticar(): string | null {
    const dados = this.dados();
    const cpf = somenteDigitos(dados.cpf);

    if (!this.administrador() && this.semPerfil()) {
      return PERFIL_OBRIGATORIO;
    }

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
      perfilAcessoId: this.semPerfil() ? null : Number(dados.perfilAcessoId),
    };

    return this.pedeSenha() ? { ...requisicao, senha: dados.senha } : requisicao;
  }
}
