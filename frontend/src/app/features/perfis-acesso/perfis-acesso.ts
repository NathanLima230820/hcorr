import { Component, computed, inject, OnInit, signal } from '@angular/core';

import { DefinicaoDeAba } from '../../core/abas/aba';
import { ServicoDeAbas } from '../../core/abas/servico-de-abas';
import { ServicoDeAvisos } from '../../core/avisos/servico-de-avisos';
import { ServicoDePermissoes } from '../../core/permissoes/servico-de-permissoes';
import { acoesPorPermissao } from '../../shared/listagem/acoes-por-permissao';
import { UiDialog } from '../../ui/ui-dialog/ui-dialog';
import { UiIcone } from '../../ui/ui-icone/ui-icone';
import { ColunaDaTabela } from '../../ui/ui-table/coluna-da-tabela';
import { UiTable } from '../../ui/ui-table/ui-table';
import { PerfilAcesso } from './models/perfil-acesso';
import { ServicoDePerfisAcesso } from './services/servico-de-perfis-acesso';

const DEFINICAO_DO_CADASTRO: DefinicaoDeAba = {
  carregar: () =>
    import('./components/cadastro-de-perfil-acesso/cadastro-de-perfil-acesso').then(
      (modulo) => modulo.CadastroDePerfilAcesso,
    ),
  id: 'perfis-acesso-cadastro',
  titulo: 'Novo perfil de acesso',
};

@Component({
  imports: [UiDialog, UiIcone, UiTable],
  selector: 'hcorr-perfis-acesso',
  templateUrl: './perfis-acesso.html',
})
export class PerfisAcesso implements OnInit {
  private readonly servicoDeAbas = inject(ServicoDeAbas);
  private readonly servicoDeAvisos = inject(ServicoDeAvisos);
  private readonly servicoDePerfisAcesso = inject(ServicoDePerfisAcesso);
  private readonly servicoDePermissoes = inject(ServicoDePermissoes);

  protected readonly apenasAtivos = signal(true);
  protected readonly carregando = signal(false);
  protected readonly erro = signal<string | null>(null);
  protected readonly linhas = signal<PerfilAcesso[]>([]);
  protected readonly paraExcluir = signal<PerfilAcesso | null>(null);
  protected readonly termo = signal('');
  protected readonly total = signal<number | null>(null);
  protected readonly ultima = signal(true);

  private pagina = 0;

  protected readonly temMais = computed(() => !this.ultima());

  protected readonly mensagemDeExclusao = computed(() => {
    const perfil = this.paraExcluir();
    return perfil
      ? `Excluir o perfil de acesso ${perfil.nome}? Esta ação não pode ser desfeita.`
      : '';
  });

  protected readonly podeIncluir = computed(() =>
    this.servicoDePermissoes.pode('PERFIS_ACESSO', 'INCLUSAO'),
  );

  protected readonly acoes = computed(() =>
    acoesPorPermissao<PerfilAcesso>({
      aoAbrir: (perfil) => this.editar(perfil),
      aoExcluir: (perfil) => this.paraExcluir.set(perfil),
      menu: 'PERFIS_ACESSO',
      nomeDe: (perfil) => perfil.nome,
      pode: (menu, operacao) => this.servicoDePermissoes.pode(menu, operacao),
    }),
  );

  protected readonly colunas: readonly ColunaDaTabela<PerfilAcesso>[] = [
    { chave: 'nome', texto: (linha) => linha.nome, titulo: 'Nome' },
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
      titulo: 'Novo perfil de acesso',
    });
  }

  protected confirmarExclusao(): void {
    const perfil = this.paraExcluir();
    if (!perfil) {
      return;
    }

    this.erro.set(null);

    this.servicoDePerfisAcesso.excluir(perfil.id).subscribe({
      next: () => {
        this.paraExcluir.set(null);
        this.servicoDeAbas.fechar(`perfis-acesso-editar-${perfil.id}`);
        this.servicoDeAvisos.sucesso('Perfil de acesso excluído com sucesso!');
        this.buscar();
      },
      error: (falha: Error) => {
        this.paraExcluir.set(null);
        this.erro.set(falha.message);
      },
    });
  }

  private editar(perfil: PerfilAcesso): void {
    const idDaAba = `perfis-acesso-editar-${perfil.id}`;

    void this.servicoDeAbas.abrir(DEFINICAO_DO_CADASTRO, {
      dados: { aoSalvar: () => this.buscar(), id: perfil.id, idDaAba },
      id: idDaAba,
      titulo: perfil.nome,
    });
  }

  private carregar(): void {
    this.carregando.set(true);
    this.erro.set(null);

    this.servicoDePerfisAcesso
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
