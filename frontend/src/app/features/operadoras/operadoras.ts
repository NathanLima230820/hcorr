import { Component, computed, inject, OnInit, signal } from '@angular/core';

import { DefinicaoDeAba } from '../../core/abas/aba';
import { ServicoDeAbas } from '../../core/abas/servico-de-abas';
import { ServicoDeAvisos } from '../../core/avisos/servico-de-avisos';
import { ServicoDePermissoes } from '../../core/permissoes/servico-de-permissoes';
import { formatarCnpj } from '../../shared/formatadores/cnpj';
import { acoesPorPermissao } from '../../shared/listagem/acoes-por-permissao';
import { UiDialog } from '../../ui/ui-dialog/ui-dialog';
import { UiIcone } from '../../ui/ui-icone/ui-icone';
import { ColunaDaTabela } from '../../ui/ui-table/coluna-da-tabela';
import { UiTable } from '../../ui/ui-table/ui-table';
import { Operadora } from './models/operadora';
import { ServicoDeOperadoras } from './services/servico-de-operadoras';

const DEFINICAO_DO_CADASTRO: DefinicaoDeAba = {
  carregar: () =>
    import('./components/cadastro-de-operadora/cadastro-de-operadora').then(
      (modulo) => modulo.CadastroDeOperadora,
    ),
  id: 'operadoras-cadastro',
  titulo: 'Nova operadora',
};

@Component({
  imports: [UiDialog, UiIcone, UiTable],
  selector: 'hcorr-operadoras',
  templateUrl: './operadoras.html',
})
export class Operadoras implements OnInit {
  private readonly servicoDeAbas = inject(ServicoDeAbas);
  private readonly servicoDeAvisos = inject(ServicoDeAvisos);
  private readonly servicoDeOperadoras = inject(ServicoDeOperadoras);
  private readonly servicoDePermissoes = inject(ServicoDePermissoes);

  protected readonly apenasAtivos = signal(true);
  protected readonly carregando = signal(false);
  protected readonly erro = signal<string | null>(null);
  protected readonly linhas = signal<Operadora[]>([]);
  protected readonly paraExcluir = signal<Operadora | null>(null);
  protected readonly termo = signal('');
  protected readonly total = signal<number | null>(null);
  protected readonly ultima = signal(true);

  private pagina = 0;

  protected readonly temMais = computed(() => !this.ultima());

  protected readonly mensagemDeExclusao = computed(() => {
    const operadora = this.paraExcluir();
    return operadora
      ? `Excluir a operadora ${operadora.nome}? Esta ação não pode ser desfeita.`
      : '';
  });

  protected readonly podeIncluir = computed(() =>
    this.servicoDePermissoes.pode('OPERADORAS', 'INCLUSAO'),
  );

  protected readonly acoes = computed(() =>
    acoesPorPermissao<Operadora>({
      aoAbrir: (operadora) => this.editar(operadora),
      aoExcluir: (operadora) => this.paraExcluir.set(operadora),
      menu: 'OPERADORAS',
      nomeDe: (operadora) => operadora.nome,
      pode: (menu, operacao) => this.servicoDePermissoes.pode(menu, operacao),
    }),
  );

  protected readonly colunas: readonly ColunaDaTabela<Operadora>[] = [
    { chave: 'nome', texto: (linha) => linha.nome, titulo: 'Nome' },
    { chave: 'cnpj', texto: (linha) => formatarCnpj(linha.cnpj), titulo: 'CNPJ' },
    { chave: 'codigoAns', texto: (linha) => linha.codigoAns, titulo: 'Código na ANS' },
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
      titulo: 'Nova operadora',
    });
  }

  protected confirmarExclusao(): void {
    const operadora = this.paraExcluir();
    if (!operadora) {
      return;
    }

    this.erro.set(null);

    this.servicoDeOperadoras.excluir(operadora.id).subscribe({
      next: () => {
        this.paraExcluir.set(null);
        this.servicoDeAbas.fechar(`operadoras-editar-${operadora.id}`);
        this.servicoDeAvisos.sucesso('Operadora excluída com sucesso!');
        this.buscar();
      },
      error: (falha: Error) => {
        this.paraExcluir.set(null);
        this.erro.set(falha.message);
      },
    });
  }

  private editar(operadora: Operadora): void {
    const idDaAba = `operadoras-editar-${operadora.id}`;

    void this.servicoDeAbas.abrir(DEFINICAO_DO_CADASTRO, {
      dados: { aoSalvar: () => this.buscar(), id: operadora.id, idDaAba },
      id: idDaAba,
      titulo: operadora.nome,
    });
  }

  private carregar(): void {
    this.carregando.set(true);
    this.erro.set(null);

    this.servicoDeOperadoras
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
