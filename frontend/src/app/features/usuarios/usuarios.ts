import { Component, computed, inject, OnInit, signal } from '@angular/core';

import { DefinicaoDeAba } from '../../core/abas/aba';
import { ServicoDeAbas } from '../../core/abas/servico-de-abas';
import { ServicoDeAvisos } from '../../core/avisos/servico-de-avisos';
import { ServicoDePermissoes } from '../../core/permissoes/servico-de-permissoes';
import { formatarCpf } from '../../shared/formatadores/cpf';
import { acoesPorPermissao } from '../../shared/listagem/acoes-por-permissao';
import { UiDialog } from '../../ui/ui-dialog/ui-dialog';
import { UiIcone } from '../../ui/ui-icone/ui-icone';
import { ColunaDaTabela } from '../../ui/ui-table/coluna-da-tabela';
import { UiTable } from '../../ui/ui-table/ui-table';
import { Usuario } from './models/usuario';
import { ServicoDeUsuarios } from './services/servico-de-usuarios';

const DEFINICAO_DO_CADASTRO: DefinicaoDeAba = {
  carregar: () =>
    import('./components/cadastro-de-usuario/cadastro-de-usuario').then(
      (modulo) => modulo.CadastroDeUsuario,
    ),
  id: 'usuarios-cadastro',
  titulo: 'Novo usuário',
};

@Component({
  imports: [UiDialog, UiIcone, UiTable],
  selector: 'hcorr-usuarios',
  templateUrl: './usuarios.html',
})
export class Usuarios implements OnInit {
  private readonly servicoDeAbas = inject(ServicoDeAbas);
  private readonly servicoDeAvisos = inject(ServicoDeAvisos);
  private readonly servicoDePermissoes = inject(ServicoDePermissoes);
  private readonly servicoDeUsuarios = inject(ServicoDeUsuarios);

  protected readonly apenasAtivos = signal(true);
  protected readonly carregando = signal(false);
  protected readonly erro = signal<string | null>(null);
  protected readonly linhas = signal<Usuario[]>([]);
  protected readonly paraExcluir = signal<Usuario | null>(null);
  protected readonly termo = signal('');
  protected readonly total = signal<number | null>(null);
  protected readonly ultima = signal(true);

  private pagina = 0;

  protected readonly temMais = computed(() => !this.ultima());

  protected readonly podeIncluir = computed(() =>
    this.servicoDePermissoes.pode('USUARIOS', 'INCLUSAO'),
  );

  protected readonly acoes = computed(() =>
    acoesPorPermissao<Usuario>({
      aoAbrir: (usuario) => this.editar(usuario),
      aoExcluir: (usuario) => this.paraExcluir.set(usuario),
      menu: 'USUARIOS',
      nomeDe: (usuario) => usuario.nome,
      pode: (menu, operacao) => this.servicoDePermissoes.pode(menu, operacao),
    }),
  );

  protected readonly colunas: readonly ColunaDaTabela<Usuario>[] = [
    { chave: 'nome', texto: (linha) => linha.nome, titulo: 'Nome' },
    { chave: 'login', texto: (linha) => linha.login, titulo: 'Login' },
    { chave: 'cpf', texto: (linha) => formatarCpf(linha.cpf), titulo: 'CPF' },
    { chave: 'perfil', texto: (linha) => linha.perfilAcessoNome, titulo: 'Perfil' },
    {
      alinhamento: 'centro',
      chave: 'ativo',
      icone: (linha) =>
        linha.ativo ? { nome: 'sim', tom: 'sucesso' } : { nome: 'nao', tom: 'perigo' },
      largura: '6rem',
      texto: (linha) => (linha.ativo ? 'Sim' : 'Não'),
      titulo: 'Ativo',
    },
  ];

  ngOnInit(): void {
    this.buscar();
  }

  protected aoDigitarTermo(evento: Event): void {
    this.termo.set((evento.target as HTMLInputElement).value);
  }

  protected aoMarcarApenasAtivos(evento: Event): void {
    this.apenasAtivos.set((evento.target as HTMLInputElement).checked);
    this.buscar();
  }

  protected buscar(): void {
    this.pagina = 0;
    this.linhas.set([]);
    this.ultima.set(true);
    this.carregar();
  }

  protected carregarMais(): void {
    this.pagina += 1;
    this.carregar();
  }

  protected novo(): void {
    void this.servicoDeAbas.abrir(DEFINICAO_DO_CADASTRO, {
      dados: { aoSalvar: () => this.buscar(), idDaAba: DEFINICAO_DO_CADASTRO.id },
      id: DEFINICAO_DO_CADASTRO.id,
      titulo: 'Novo usuário',
    });
  }

  protected confirmarExclusao(): void {
    const usuario = this.paraExcluir();
    if (!usuario) {
      return;
    }

    this.erro.set(null);

    this.servicoDeUsuarios.excluir(usuario.id).subscribe({
      next: () => {
        this.paraExcluir.set(null);
        this.servicoDeAbas.fechar(`usuarios-editar-${usuario.id}`);
        this.servicoDeAvisos.sucesso('Usuário excluído com sucesso!');
        this.buscar();
      },
      error: (falha: Error) => {
        this.paraExcluir.set(null);
        this.erro.set(falha.message);
      },
    });
  }

  protected mensagemDeExclusao(): string {
    const usuario = this.paraExcluir();
    return usuario ? `Excluir o usuário ${usuario.nome}? Esta ação não pode ser desfeita.` : '';
  }

  private editar(usuario: Usuario): void {
    const idDaAba = `usuarios-editar-${usuario.id}`;

    void this.servicoDeAbas.abrir(DEFINICAO_DO_CADASTRO, {
      dados: { aoSalvar: () => this.buscar(), id: usuario.id, idDaAba },
      id: idDaAba,
      titulo: usuario.login,
    });
  }

  private carregar(): void {
    this.carregando.set(true);
    this.erro.set(null);

    this.servicoDeUsuarios
      .listar({ apenasAtivos: this.apenasAtivos(), termo: this.termo() }, this.pagina)
      .subscribe({
        next: (resultado) => {
          this.linhas.update((atuais) => [...atuais, ...resultado.conteudo]);
          this.total.set(resultado.total);
          this.ultima.set(resultado.ultima);
          this.carregando.set(false);
        },
        error: (falha: Error) => {
          this.erro.set(falha.message);
          this.carregando.set(false);
        },
      });
  }
}
