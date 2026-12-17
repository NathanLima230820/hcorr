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
import { Banco } from './models/banco';
import { ServicoDeBancos } from './services/servico-de-bancos';

const DEFINICAO_DO_CADASTRO: DefinicaoDeAba = {
  carregar: () =>
    import('./components/cadastro-de-banco/cadastro-de-banco').then(
      (modulo) => modulo.CadastroDeBanco,
    ),
  id: 'bancos-cadastro',
  titulo: 'Novo banco',
};

@Component({
  imports: [UiDialog, UiIcone, UiTable],
  selector: 'hcorr-bancos',
  templateUrl: './bancos.html',
})
export class Bancos implements OnInit {
  private readonly servicoDeAbas = inject(ServicoDeAbas);
  private readonly servicoDeAvisos = inject(ServicoDeAvisos);
  private readonly servicoDeBancos = inject(ServicoDeBancos);
  private readonly servicoDePermissoes = inject(ServicoDePermissoes);

  protected readonly apenasAtivos = signal(true);
  protected readonly carregando = signal(false);
  protected readonly erro = signal<string | null>(null);
  protected readonly linhas = signal<Banco[]>([]);
  protected readonly paraExcluir = signal<Banco | null>(null);
  protected readonly termo = signal('');
  protected readonly total = signal<number | null>(null);
  protected readonly ultima = signal(true);

  private pagina = 0;

  protected readonly temMais = computed(() => !this.ultima());

  protected readonly mensagemDeExclusao = computed(() => {
    const banco = this.paraExcluir();
    return banco ? `Excluir o banco ${banco.nome}? Esta ação não pode ser desfeita.` : '';
  });

  protected readonly podeIncluir = computed(() =>
    this.servicoDePermissoes.pode('BANCOS', 'INCLUSAO'),
  );

  protected readonly acoes = computed(() =>
    acoesPorPermissao<Banco>({
      aoAbrir: (banco) => this.editar(banco),
      aoExcluir: (banco) => this.paraExcluir.set(banco),
      menu: 'BANCOS',
      nomeDe: (banco) => banco.nome,
      pode: (menu, operacao) => this.servicoDePermissoes.pode(menu, operacao),
    }),
  );

  protected readonly colunas: readonly ColunaDaTabela<Banco>[] = [
    { chave: 'codigo', largura: '7rem', texto: (linha) => linha.codigo, titulo: 'Código' },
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
      titulo: 'Novo banco',
    });
  }

  protected confirmarExclusao(): void {
    const banco = this.paraExcluir();
    if (!banco) {
      return;
    }

    this.erro.set(null);

    this.servicoDeBancos.excluir(banco.id).subscribe({
      next: () => {
        this.paraExcluir.set(null);
        this.servicoDeAbas.fechar(`bancos-editar-${banco.id}`);
        this.servicoDeAvisos.sucesso('Banco excluído com sucesso!');
        this.buscar();
      },
      error: (falha: Error) => {
        this.paraExcluir.set(null);
        this.erro.set(falha.message);
      },
    });
  }

  private editar(banco: Banco): void {
    const idDaAba = `bancos-editar-${banco.id}`;

    void this.servicoDeAbas.abrir(DEFINICAO_DO_CADASTRO, {
      dados: { aoSalvar: () => this.buscar(), id: banco.id, idDaAba },
      id: idDaAba,
      titulo: banco.nome,
    });
  }

  private carregar(): void {
    this.carregando.set(true);
    this.erro.set(null);

    this.servicoDeBancos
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
