import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';

import { formatarCnpj } from '../../shared/formatadores/cnpj';
import { formatarCpf } from '../../shared/formatadores/cpf';
import { UiIcone } from '../../ui/ui-icone/ui-icone';
import { AcaoDaTabela, ColunaDaTabela } from '../../ui/ui-table/coluna-da-tabela';
import { UiTable } from '../../ui/ui-table/ui-table';
import { Cliente, ROTULO_DO_TIPO, SIGLA_DO_TIPO } from './models/cliente';
import { ServicoDeClientes } from './services/servico-de-clientes';

@Component({
  host: { class: 'block h-full' },
  imports: [UiIcone, UiTable],
  selector: 'hcorr-clientes',
  templateUrl: './clientes.html',
})
export class Clientes implements OnInit {
  private readonly roteador = inject(Router);
  private readonly servicoDeClientes = inject(ServicoDeClientes);

  protected readonly apenasAtivos = signal(true);
  protected readonly carregando = signal(false);
  protected readonly erro = signal<string | null>(null);
  protected readonly linhas = signal<Cliente[]>([]);
  protected readonly termo = signal('');
  protected readonly total = signal<number | null>(null);
  protected readonly ultima = signal(true);

  private pagina = 0;

  protected readonly temMais = computed(() => !this.ultima());

  protected readonly acoes: readonly AcaoDaTabela<Cliente>[] = [
    {
      aoAcionar: (cliente) => void this.roteador.navigate(['/clientes', cliente.id]),
      chave: 'editar',
      dica: 'Editar',
      icone: 'editar',
      rotulo: (cliente) => `Editar ${cliente.nome}`,
      titulo: 'Editar',
      tom: 'primario',
    },
  ];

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
    void this.roteador.navigate(['/clientes', 'novo']);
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
