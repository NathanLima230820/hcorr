import { Component, computed, inject, OnInit, signal } from '@angular/core';

import { DefinicaoDeAba } from '../../core/abas/aba';
import { ServicoDeAbas } from '../../core/abas/servico-de-abas';
import { ServicoDeAvisos } from '../../core/avisos/servico-de-avisos';
import { ServicoDePermissoes } from '../../core/permissoes/servico-de-permissoes';
import { formatarCnpj } from '../../shared/formatadores/cnpj';
import { formatarCpf } from '../../shared/formatadores/cpf';
import { acoesPorPermissao } from '../../shared/listagem/acoes-por-permissao';
import { UiDialog } from '../../ui/ui-dialog/ui-dialog';
import { UiIcone } from '../../ui/ui-icone/ui-icone';
import { ColunaDaTabela } from '../../ui/ui-table/coluna-da-tabela';
import { UiTable } from '../../ui/ui-table/ui-table';
import { Cliente, ROTULO_DO_TIPO, SIGLA_DO_TIPO } from './models/cliente';
import { ServicoDeClientes } from './services/servico-de-clientes';

const DEFINICAO_DO_CADASTRO: DefinicaoDeAba = {
  carregar: () =>
    import('./components/cadastro-de-cliente/cadastro-de-cliente').then(
      (modulo) => modulo.CadastroDeCliente,
    ),
  id: 'clientes-cadastro',
  titulo: 'Novo cliente',
};

@Component({
  imports: [UiDialog, UiIcone, UiTable],
  selector: 'hcorr-clientes',
  templateUrl: './clientes.html',
})
export class Clientes implements OnInit {
  private readonly servicoDeAbas = inject(ServicoDeAbas);
  private readonly servicoDeAvisos = inject(ServicoDeAvisos);
  private readonly servicoDeClientes = inject(ServicoDeClientes);
  private readonly servicoDePermissoes = inject(ServicoDePermissoes);

  protected readonly apenasAtivos = signal(true);
  protected readonly carregando = signal(false);
  protected readonly erro = signal<string | null>(null);
  protected readonly linhas = signal<Cliente[]>([]);
  protected readonly paraExcluir = signal<Cliente | null>(null);
  protected readonly termo = signal('');
  protected readonly total = signal<number | null>(null);
  protected readonly ultima = signal(true);

  private pagina = 0;

  protected readonly temMais = computed(() => !this.ultima());

  protected readonly mensagemDeExclusao = computed(() => {
    const cliente = this.paraExcluir();
    return cliente ? `Excluir o cliente ${cliente.nome}? Esta ação não pode ser desfeita.` : '';
  });

  protected readonly podeIncluir = computed(() =>
    this.servicoDePermissoes.pode('CLIENTES', 'INCLUSAO'),
  );

  protected readonly acoes = computed(() =>
    acoesPorPermissao<Cliente>({
      aoAbrir: (cliente) => this.editar(cliente),
      aoExcluir: (cliente) => this.paraExcluir.set(cliente),
      menu: 'CLIENTES',
      nomeDe: (cliente) => cliente.nome,
      pode: (menu, operacao) => this.servicoDePermissoes.pode(menu, operacao),
    }),
  );

  protected readonly colunas: readonly ColunaDaTabela<Cliente>[] = [
    {
      alinhamento: 'centro',
      chave: 'tipo',
      largura: '4rem',
      extenso: (linha) => ROTULO_DO_TIPO[linha.tipo],
      texto: (linha) => SIGLA_DO_TIPO[linha.tipo],
      titulo: 'Tipo',
    },
    { chave: 'nome', texto: (linha) => linha.nome, titulo: 'Nome' },
    {
      chave: 'documento',
      texto: (linha) =>
        linha.tipo === 'PESSOA_FISICA'
          ? formatarCpf(linha.documento)
          : formatarCnpj(linha.documento),
      titulo: 'CPF/CNPJ',
    },
    {
      chave: 'cidade',
      texto: (linha) => [linha.cidade, linha.uf].filter((parte) => !!parte).join('/'),
      titulo: 'Cidade/UF',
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
      titulo: 'Novo cliente',
    });
  }

  protected confirmarExclusao(): void {
    const cliente = this.paraExcluir();
    if (!cliente) {
      return;
    }

    this.erro.set(null);

    this.servicoDeClientes.excluir(cliente.id).subscribe({
      next: () => {
        this.paraExcluir.set(null);
        this.servicoDeAbas.fechar(`clientes-editar-${cliente.id}`);
        this.servicoDeAvisos.sucesso('Cliente excluído com sucesso!');
        this.buscar();
      },
      error: (falha: Error) => {
        this.paraExcluir.set(null);
        this.erro.set(falha.message);
      },
    });
  }

  private editar(cliente: Cliente): void {
    const idDaAba = `clientes-editar-${cliente.id}`;

    void this.servicoDeAbas.abrir(DEFINICAO_DO_CADASTRO, {
      dados: { aoSalvar: () => this.buscar(), id: cliente.id, idDaAba },
      id: idDaAba,
      titulo: cliente.nome,
    });
  }

  private carregar(): void {
    this.carregando.set(true);
    this.erro.set(null);

    this.servicoDeClientes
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
