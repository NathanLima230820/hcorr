import { Component, computed, inject, OnInit, signal } from '@angular/core';

import { DefinicaoDeAba } from '../../core/abas/aba';
import { ServicoDeAbas } from '../../core/abas/servico-de-abas';
import { ServicoDeAvisos } from '../../core/avisos/servico-de-avisos';
import { ServicoDePermissoes } from '../../core/permissoes/servico-de-permissoes';
import { formatarData } from '../../shared/formatadores/data';
import { acoesPorPermissao } from '../../shared/listagem/acoes-por-permissao';
import { UiDialog } from '../../ui/ui-dialog/ui-dialog';
import { UiIcone } from '../../ui/ui-icone/ui-icone';
import { ColunaDaTabela } from '../../ui/ui-table/coluna-da-tabela';
import { UiTable } from '../../ui/ui-table/ui-table';
import { TabelaComissao } from './models/tabela-comissao';
import { ServicoDeTabelasComissao } from './services/servico-de-tabelas-comissao';

const DEFINICAO_DO_CADASTRO: DefinicaoDeAba = {
  carregar: () =>
    import('./components/cadastro-de-tabela-comissao/cadastro-de-tabela-comissao').then(
      (modulo) => modulo.CadastroDeTabelaComissao,
    ),
  id: 'tabelas-comissao-cadastro',
  titulo: 'Nova tabela de comissão',
};

@Component({
  imports: [UiDialog, UiIcone, UiTable],
  selector: 'hcorr-tabelas-comissao',
  templateUrl: './tabelas-comissao.html',
})
export class TabelasComissao implements OnInit {
  private readonly servicoDeAbas = inject(ServicoDeAbas);
  private readonly servicoDeAvisos = inject(ServicoDeAvisos);
  private readonly servicoDeTabelasComissao = inject(ServicoDeTabelasComissao);
  private readonly servicoDePermissoes = inject(ServicoDePermissoes);

  protected readonly apenasAtivos = signal(true);
  protected readonly carregando = signal(false);
  protected readonly erro = signal<string | null>(null);
  protected readonly linhas = signal<TabelaComissao[]>([]);
  protected readonly paraExcluir = signal<TabelaComissao | null>(null);
  protected readonly termo = signal('');
  protected readonly total = signal<number | null>(null);
  protected readonly ultima = signal(true);

  private pagina = 0;

  protected readonly temMais = computed(() => !this.ultima());

  protected readonly mensagemDeExclusao = computed(() => {
    const tabela = this.paraExcluir();
    return tabela
      ? `Excluir a tabela de comissão ${tabela.nome}? Esta ação não pode ser desfeita.`
      : '';
  });

  protected readonly podeIncluir = computed(() =>
    this.servicoDePermissoes.pode('TABELAS_COMISSAO', 'INCLUSAO'),
  );

  protected readonly acoes = computed(() =>
    acoesPorPermissao<TabelaComissao>({
      aoAbrir: (tabela) => this.editar(tabela),
      aoExcluir: (tabela) => this.paraExcluir.set(tabela),
      menu: 'TABELAS_COMISSAO',
      nomeDe: (tabela) => tabela.nome,
      pode: (menu, operacao) => this.servicoDePermissoes.pode(menu, operacao),
    }),
  );

  protected readonly colunas: readonly ColunaDaTabela<TabelaComissao>[] = [
    { chave: 'nome', texto: (linha) => linha.nome, titulo: 'Nome' },
    {
      chave: 'vigencia',
      texto: (linha) =>
        linha.vigenciaFim
          ? `${formatarData(linha.vigenciaInicio)} a ${formatarData(linha.vigenciaFim)}`
          : `Desde ${formatarData(linha.vigenciaInicio)}`,
      titulo: 'Vigência',
    },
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
      titulo: 'Nova tabela de comissão',
    });
  }

  protected confirmarExclusao(): void {
    const tabela = this.paraExcluir();
    if (!tabela) {
      return;
    }

    this.erro.set(null);

    this.servicoDeTabelasComissao.excluir(tabela.id).subscribe({
      next: () => {
        this.paraExcluir.set(null);
        this.servicoDeAbas.fechar(`tabelas-comissao-editar-${tabela.id}`);
        this.servicoDeAvisos.sucesso('Tabela de comissão excluída com sucesso!');
        this.buscar();
      },
      error: (falha: Error) => {
        this.paraExcluir.set(null);
        this.erro.set(falha.message);
      },
    });
  }

  private editar(tabela: TabelaComissao): void {
    const idDaAba = `tabelas-comissao-editar-${tabela.id}`;

    void this.servicoDeAbas.abrir(DEFINICAO_DO_CADASTRO, {
      dados: { aoSalvar: () => this.buscar(), id: tabela.id, idDaAba },
      id: idDaAba,
      titulo: tabela.nome,
    });
  }

  private carregar(): void {
    this.carregando.set(true);
    this.erro.set(null);

    this.servicoDeTabelasComissao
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
