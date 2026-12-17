import { Component, computed, inject, OnInit, signal } from '@angular/core';

import { DefinicaoDeAba } from '../../core/abas/aba';
import { ServicoDeAbas } from '../../core/abas/servico-de-abas';
import { ServicoDeAvisos } from '../../core/avisos/servico-de-avisos';
import { ServicoDePermissoes } from '../../core/permissoes/servico-de-permissoes';
import { formatarCpf } from '../../shared/formatadores/cpf';
import { mascararTelefone } from '../../shared/formatadores/telefone';
import { acoesPorPermissao } from '../../shared/listagem/acoes-por-permissao';
import { UiDialog } from '../../ui/ui-dialog/ui-dialog';
import { UiIcone } from '../../ui/ui-icone/ui-icone';
import { ColunaDaTabela } from '../../ui/ui-table/coluna-da-tabela';
import { UiTable } from '../../ui/ui-table/ui-table';
import { Vendedor } from './models/vendedor';
import { ServicoDeVendedores } from './services/servico-de-vendedores';

const DEFINICAO_DO_CADASTRO: DefinicaoDeAba = {
  carregar: () =>
    import('./components/cadastro-de-vendedor/cadastro-de-vendedor').then(
      (modulo) => modulo.CadastroDeVendedor,
    ),
  id: 'vendedores-cadastro',
  titulo: 'Novo vendedor',
};

@Component({
  imports: [UiDialog, UiIcone, UiTable],
  selector: 'hcorr-vendedores',
  templateUrl: './vendedores.html',
})
export class Vendedores implements OnInit {
  private readonly servicoDeAbas = inject(ServicoDeAbas);
  private readonly servicoDeAvisos = inject(ServicoDeAvisos);
  private readonly servicoDeVendedores = inject(ServicoDeVendedores);
  private readonly servicoDePermissoes = inject(ServicoDePermissoes);

  protected readonly apenasAtivos = signal(true);
  protected readonly carregando = signal(false);
  protected readonly erro = signal<string | null>(null);
  protected readonly linhas = signal<Vendedor[]>([]);
  protected readonly paraExcluir = signal<Vendedor | null>(null);
  protected readonly termo = signal('');
  protected readonly total = signal<number | null>(null);
  protected readonly ultima = signal(true);

  private pagina = 0;

  protected readonly temMais = computed(() => !this.ultima());

  protected readonly mensagemDeExclusao = computed(() => {
    const vendedor = this.paraExcluir();
    return vendedor
      ? `Excluir o vendedor ${vendedor.nome} e o usuário dele? Esta ação não pode ser desfeita.`
      : '';
  });

  protected readonly podeIncluir = computed(() =>
    this.servicoDePermissoes.pode('VENDEDORES', 'INCLUSAO'),
  );

  protected readonly acoes = computed(() =>
    acoesPorPermissao<Vendedor>({
      aoAbrir: (vendedor) => this.editar(vendedor),
      aoExcluir: (vendedor) => this.paraExcluir.set(vendedor),
      menu: 'VENDEDORES',
      nomeDe: (vendedor) => vendedor.nome,
      pode: (menu, operacao) => this.servicoDePermissoes.pode(menu, operacao),
    }),
  );

  protected readonly colunas: readonly ColunaDaTabela<Vendedor>[] = [
    { chave: 'nome', texto: (linha) => linha.nome, titulo: 'Nome' },
    { chave: 'login', texto: (linha) => linha.login, titulo: 'Login' },
    { chave: 'cpf', texto: (linha) => formatarCpf(linha.cpf), titulo: 'CPF' },
    {
      chave: 'telefone',
      texto: (linha) => mascararTelefone(linha.telefone ?? ''),
      titulo: 'Telefone',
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
      titulo: 'Novo vendedor',
    });
  }

  protected confirmarExclusao(): void {
    const vendedor = this.paraExcluir();
    if (!vendedor) {
      return;
    }

    this.erro.set(null);

    this.servicoDeVendedores.excluir(vendedor.id).subscribe({
      next: () => {
        this.paraExcluir.set(null);
        this.servicoDeAbas.fechar(`vendedores-editar-${vendedor.id}`);
        this.servicoDeAvisos.sucesso('Vendedor excluído com sucesso!');
        this.buscar();
      },
      error: (falha: Error) => {
        this.paraExcluir.set(null);
        this.erro.set(falha.message);
      },
    });
  }

  private editar(vendedor: Vendedor): void {
    const idDaAba = `vendedores-editar-${vendedor.id}`;

    void this.servicoDeAbas.abrir(DEFINICAO_DO_CADASTRO, {
      dados: { aoSalvar: () => this.buscar(), id: vendedor.id, idDaAba },
      id: idDaAba,
      titulo: vendedor.nome,
    });
  }

  private carregar(): void {
    this.carregando.set(true);
    this.erro.set(null);

    this.servicoDeVendedores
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
