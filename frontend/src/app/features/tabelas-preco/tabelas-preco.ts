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
import { TabelaPreco } from './models/tabela-preco';
import { ServicoDeTabelasPreco } from './services/servico-de-tabelas-preco';

const DEFINICAO_DO_CADASTRO: DefinicaoDeAba = {
  carregar: () =>
    import('./components/cadastro-de-tabela-preco/cadastro-de-tabela-preco').then(
      (modulo) => modulo.CadastroDeTabelaPreco,
    ),
  id: 'tabelas-preco-cadastro',
  titulo: 'Nova tabela de preço',
};

export function textoDaVigencia(inicio: string, fim: string | null): string {
  return fim ? `${formatarData(inicio)} a ${formatarData(fim)}` : `Desde ${formatarData(inicio)}`;
}

@Component({
  imports: [UiDialog, UiIcone, UiTable],
  selector: 'hcorr-tabelas-preco',
  templateUrl: './tabelas-preco.html',
})
export class TabelasPreco implements OnInit {
  private readonly servicoDeAbas = inject(ServicoDeAbas);
  private readonly servicoDeAvisos = inject(ServicoDeAvisos);
  private readonly servicoDePermissoes = inject(ServicoDePermissoes);
  private readonly servicoDeTabelasPreco = inject(ServicoDeTabelasPreco);

  protected readonly apenasAtivos = signal(true);
  protected readonly carregando = signal(false);
  protected readonly erro = signal<string | null>(null);
  protected readonly linhas = signal<TabelaPreco[]>([]);
  protected readonly paraExcluir = signal<TabelaPreco | null>(null);
  protected readonly termo = signal('');
  protected readonly total = signal<number | null>(null);
  protected readonly ultima = signal(true);

  private pagina = 0;

  protected readonly temMais = computed(() => !this.ultima());

  protected readonly mensagemDeExclusao = computed(() => {
    const tabela = this.paraExcluir();
    return tabela
      ? `Excluir a tabela de preço ${tabela.nome}? Esta ação não pode ser desfeita.`
      : '';
  });

  protected readonly podeIncluir = computed(() =>
    this.servicoDePermissoes.pode('TABELAS_PRECO', 'INCLUSAO'),
  );

  protected readonly acoes = computed(() =>
    acoesPorPermissao<TabelaPreco>({
      aoAbrir: (tabela) => this.editar(tabela),
      aoExcluir: (tabela) => this.paraExcluir.set(tabela),
      menu: 'TABELAS_PRECO',
      nomeDe: (tabela) => tabela.nome,
      pode: (menu, operacao) => this.servicoDePermissoes.pode(menu, operacao),
    }),
  );

  protected readonly colunas: readonly ColunaDaTabela<TabelaPreco>[] = [
    { chave: 'nome', texto: (linha) => linha.nome, titulo: 'Nome' },
    { chave: 'operadora', texto: (linha) => linha.operadoraNome, titulo: 'Operadora' },
    {
      chave: 'vigencia',
      texto: (linha) => textoDaVigencia(linha.vigenciaInicio, linha.vigenciaFim),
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
      titulo: 'Nova tabela de preço',
    });
  }

  protected confirmarExclusao(): void {
    const tabela = this.paraExcluir();
    if (!tabela) {
      return;
    }

    this.erro.set(null);

    this.servicoDeTabelasPreco.excluir(tabela.id).subscribe({
      next: () => {
        this.paraExcluir.set(null);
        this.servicoDeAbas.fechar(`tabelas-preco-editar-${tabela.id}`);
        this.servicoDeAvisos.sucesso('Tabela de preço excluída com sucesso!');
        this.buscar();
      },
      error: (falha: Error) => {
        this.paraExcluir.set(null);
        this.erro.set(falha.message);
      },
    });
  }

  private editar(tabela: TabelaPreco): void {
    const idDaAba = `tabelas-preco-editar-${tabela.id}`;

    void this.servicoDeAbas.abrir(DEFINICAO_DO_CADASTRO, {
      dados: { aoSalvar: () => this.buscar(), id: tabela.id, idDaAba },
      id: idDaAba,
      titulo: tabela.nome,
    });
  }

  private carregar(): void {
    this.carregando.set(true);
    this.erro.set(null);

    this.servicoDeTabelasPreco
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
