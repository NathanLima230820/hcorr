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
import { Plano, ROTULO_DA_ACOMODACAO } from './models/plano';
import { ServicoDePlanos } from './services/servico-de-planos';

const DEFINICAO_DO_CADASTRO: DefinicaoDeAba = {
  carregar: () =>
    import('./components/cadastro-de-plano/cadastro-de-plano').then(
      (modulo) => modulo.CadastroDePlano,
    ),
  id: 'planos-cadastro',
  titulo: 'Novo plano',
};

@Component({
  imports: [UiDialog, UiIcone, UiTable],
  selector: 'hcorr-planos',
  templateUrl: './planos.html',
})
export class Planos implements OnInit {
  private readonly servicoDeAbas = inject(ServicoDeAbas);
  private readonly servicoDeAvisos = inject(ServicoDeAvisos);
  private readonly servicoDePermissoes = inject(ServicoDePermissoes);
  private readonly servicoDePlanos = inject(ServicoDePlanos);

  protected readonly apenasAtivos = signal(true);
  protected readonly carregando = signal(false);
  protected readonly erro = signal<string | null>(null);
  protected readonly linhas = signal<Plano[]>([]);
  protected readonly paraExcluir = signal<Plano | null>(null);
  protected readonly termo = signal('');
  protected readonly total = signal<number | null>(null);
  protected readonly ultima = signal(true);

  private pagina = 0;

  protected readonly temMais = computed(() => !this.ultima());

  protected readonly mensagemDeExclusao = computed(() => {
    const plano = this.paraExcluir();
    return plano ? `Excluir o plano ${plano.nome}? Esta ação não pode ser desfeita.` : '';
  });

  protected readonly podeIncluir = computed(() =>
    this.servicoDePermissoes.pode('PLANOS', 'INCLUSAO'),
  );

  protected readonly acoes = computed(() =>
    acoesPorPermissao<Plano>({
      aoAbrir: (plano) => this.editar(plano),
      aoExcluir: (plano) => this.paraExcluir.set(plano),
      menu: 'PLANOS',
      nomeDe: (plano) => plano.nome,
      pode: (menu, operacao) => this.servicoDePermissoes.pode(menu, operacao),
    }),
  );

  protected readonly colunas: readonly ColunaDaTabela<Plano>[] = [
    { chave: 'nome', texto: (linha) => linha.nome, titulo: 'Nome' },
    { chave: 'operadora', texto: (linha) => linha.operadoraNome, titulo: 'Operadora' },
    { chave: 'codigoAns', texto: (linha) => linha.codigoAns, titulo: 'Código na ANS' },
    {
      chave: 'acomodacao',
      texto: (linha) => ROTULO_DA_ACOMODACAO[linha.acomodacao],
      titulo: 'Acomodação',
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
      titulo: 'Novo plano',
    });
  }

  protected confirmarExclusao(): void {
    const plano = this.paraExcluir();
    if (!plano) {
      return;
    }

    this.erro.set(null);

    this.servicoDePlanos.excluir(plano.id).subscribe({
      next: () => {
        this.paraExcluir.set(null);
        this.servicoDeAbas.fechar(`planos-editar-${plano.id}`);
        this.servicoDeAvisos.sucesso('Plano excluído com sucesso!');
        this.buscar();
      },
      error: (falha: Error) => {
        this.paraExcluir.set(null);
        this.erro.set(falha.message);
      },
    });
  }

  private editar(plano: Plano): void {
    const idDaAba = `planos-editar-${plano.id}`;

    void this.servicoDeAbas.abrir(DEFINICAO_DO_CADASTRO, {
      dados: { aoSalvar: () => this.buscar(), id: plano.id, idDaAba },
      id: idDaAba,
      titulo: plano.nome,
    });
  }

  private carregar(): void {
    this.carregando.set(true);
    this.erro.set(null);

    this.servicoDePlanos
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
