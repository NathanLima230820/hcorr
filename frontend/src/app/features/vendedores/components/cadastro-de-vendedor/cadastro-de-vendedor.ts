import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { email, form, FormField, maxLength, required } from '@angular/forms/signals';
import { firstValueFrom } from 'rxjs';

import { ServicoDeAbas } from '../../../../core/abas/servico-de-abas';
import { ServicoDeAvisos } from '../../../../core/avisos/servico-de-avisos';
import { ServicoDePermissoes } from '../../../../core/permissoes/servico-de-permissoes';
import { mascararCpf, somenteDigitos } from '../../../../shared/formatadores/cpf';
import { mascararTelefone } from '../../../../shared/formatadores/telefone';
import {
  BancoDaSelecao,
  ComissaoDoVendedor,
  ItemDaSelecao,
  VendedorRequisicao,
} from '../../models/vendedor';
import { ServicoDeVendedores } from '../../services/servico-de-vendedores';

const CPF_INVALIDO = 'O CPF deve ter 11 dígitos!';
const TELEFONE_INVALIDO = 'O telefone deve ter DDD e número!';

interface OpcaoDeBanco {
  readonly id: number;
  readonly rotulo: string;
}

@Component({
  imports: [FormField],
  selector: 'hcorr-cadastro-de-vendedor',
  templateUrl: './cadastro-de-vendedor.html',
})
export class CadastroDeVendedor implements OnInit {
  private readonly servicoDeAbas = inject(ServicoDeAbas);
  private readonly servicoDeAvisos = inject(ServicoDeAvisos);
  private readonly servicoDePermissoes = inject(ServicoDePermissoes);
  private readonly servicoDeVendedores = inject(ServicoDeVendedores);

  readonly aoSalvar = input<() => void>();
  readonly id = input<number>();
  readonly idDaAba = input.required<string>();

  protected readonly dados = signal({
    agencia: '',
    ativo: true,
    bancoId: null as number | null,
    conta: '',
    cpf: '',
    email: '',
    nome: '',
    pix: '',
    telefone: '',
  });

  protected readonly formulario = form(this.dados, (caminho) => {
    maxLength(caminho.agencia, 20);
    maxLength(caminho.conta, 20);
    required(caminho.cpf);
    email(caminho.email);
    maxLength(caminho.email, 120);
    required(caminho.nome);
    maxLength(caminho.nome, 120);
    maxLength(caminho.pix, 120);
  });

  protected readonly comissoes = signal<ComissaoDoVendedor[]>([]);
  protected readonly erroDoVinculo = signal<string | null>(null);
  protected readonly novaOperadoraId = signal('');
  protected readonly novaTabelaId = signal('');
  protected readonly novoPlanoId = signal('');
  protected readonly operadoras = signal<ItemDaSelecao[]>([]);
  protected readonly planosDaOperadora = signal<ItemDaSelecao[]>([]);
  protected readonly tabelasComissao = signal<ItemDaSelecao[]>([]);

  protected readonly opcoesDeTabela = computed<ItemDaSelecao[]>(() => {
    const ativas = this.tabelasComissao();
    const ids = new Set(ativas.map((tabela) => tabela.id));
    const antigas = new Map<number, ItemDaSelecao>();
    for (const comissao of this.comissoes()) {
      if (!ids.has(comissao.tabelaComissaoId)) {
        antigas.set(comissao.tabelaComissaoId, {
          id: comissao.tabelaComissaoId,
          nome: `${comissao.tabelaComissaoNome} (inativa)`,
        });
      }
    }
    return [...ativas, ...antigas.values()];
  });

  protected readonly bancos = signal<BancoDaSelecao[]>([]);
  protected readonly bancoAtual = signal<OpcaoDeBanco | null>(null);
  protected readonly carregando = signal(false);
  protected readonly erro = signal<string | null>(null);
  protected readonly login = signal<string | null>(null);
  protected readonly salvando = signal(false);

  protected readonly edicao = computed(() => this.id() !== undefined);

  protected readonly podeSalvar = computed(() =>
    this.servicoDePermissoes.pode('VENDEDORES', this.edicao() ? 'ALTERACAO' : 'INCLUSAO'),
  );

  protected readonly titulo = computed(() => {
    if (!this.edicao()) {
      return 'Novo vendedor';
    }
    return this.podeSalvar() ? 'Editar vendedor' : 'Visualizar vendedor';
  });

  protected readonly opcoesDeBanco = computed<OpcaoDeBanco[]>(() => {
    const opcoes = this.bancos().map((banco) => ({
      id: banco.id,
      rotulo: `${banco.codigo} - ${banco.nome}`,
    }));
    const atual = this.bancoAtual();
    if (atual && !opcoes.some((opcao) => opcao.id === atual.id)) {
      return [...opcoes, atual];
    }
    return opcoes;
  });

  ngOnInit(): void {
    this.servicoDeVendedores.bancos().subscribe({
      next: (bancos) => this.bancos.set(bancos),
      error: (falha: Error) => this.erro.set(falha.message),
    });
    this.servicoDeVendedores.operadoras().subscribe({
      next: (operadoras) => this.operadoras.set(operadoras),
      error: (falha: Error) => this.erro.set(falha.message),
    });
    this.servicoDeVendedores.tabelasComissao().subscribe({
      next: (tabelas) => this.tabelasComissao.set(tabelas),
      error: (falha: Error) => this.erro.set(falha.message),
    });

    const id = this.id();
    if (id === undefined) {
      return;
    }

    this.carregando.set(true);
    this.servicoDeVendedores.editar(id).subscribe({
      next: (vendedor) => {
        this.dados.set({
          agencia: vendedor.agencia ?? '',
          ativo: vendedor.ativo,
          bancoId: vendedor.bancoId,
          conta: vendedor.conta ?? '',
          cpf: mascararCpf(vendedor.cpf),
          email: vendedor.email ?? '',
          nome: vendedor.nome,
          pix: vendedor.pix ?? '',
          telefone: mascararTelefone(vendedor.telefone ?? ''),
        });
        if (vendedor.bancoId !== null && vendedor.bancoNome !== null) {
          this.bancoAtual.set({ id: vendedor.bancoId, rotulo: vendedor.bancoNome });
        }
        this.login.set(vendedor.login);
        this.comissoes.set([...vendedor.comissoes]);
        this.carregando.set(false);
      },
      error: (falha: Error) => {
        this.erro.set(falha.message);
        this.carregando.set(false);
      },
    });
  }

  protected bancoEscolhido(id: number): boolean {
    return this.dados().bancoId === id;
  }

  protected aoEscolherBanco(evento: Event): void {
    const valor = (evento.target as HTMLSelectElement).value;
    this.dados.update((atuais) => ({ ...atuais, bancoId: valor ? Number(valor) : null }));
  }

  protected aoEscolherNovaOperadora(evento: Event): void {
    const operadoraId = (evento.target as HTMLSelectElement).value;
    this.novaOperadoraId.set(operadoraId);
    this.novoPlanoId.set('');
    this.planosDaOperadora.set([]);
    if (!operadoraId) {
      return;
    }
    this.servicoDeVendedores.planos(Number(operadoraId)).subscribe({
      next: (planos) => this.planosDaOperadora.set(planos),
      error: (falha: Error) => this.erroDoVinculo.set(falha.message),
    });
  }

  protected aoEscolherNovoPlano(evento: Event): void {
    this.novoPlanoId.set((evento.target as HTMLSelectElement).value);
  }

  protected aoEscolherNovaTabela(evento: Event): void {
    this.novaTabelaId.set((evento.target as HTMLSelectElement).value);
  }

  protected aoTrocarTabela(planoId: number, evento: Event): void {
    const tabelaId = Number((evento.target as HTMLSelectElement).value);
    const tabela = this.opcoesDeTabela().find((opcao) => opcao.id === tabelaId);
    if (!tabela) {
      return;
    }
    this.comissoes.update((comissoes) =>
      comissoes.map((comissao) =>
        comissao.planoId === planoId
          ? { ...comissao, tabelaComissaoId: tabela.id, tabelaComissaoNome: tabela.nome }
          : comissao,
      ),
    );
  }

  protected adicionarVinculo(): void {
    this.erroDoVinculo.set(null);
    const operadora = this.operadoras().find(
      (opcao) => String(opcao.id) === this.novaOperadoraId(),
    );
    const plano = this.planosDaOperadora().find((opcao) => String(opcao.id) === this.novoPlanoId());
    const tabela = this.tabelasComissao().find((opcao) => String(opcao.id) === this.novaTabelaId());

    if (!operadora || !plano || !tabela) {
      this.erroDoVinculo.set('Escolha a operadora, o plano e a tabela para adicionar!');
      return;
    }
    if (this.comissoes().some((comissao) => comissao.planoId === plano.id)) {
      this.erroDoVinculo.set('Este plano já tem uma tabela de comissão para o vendedor!');
      return;
    }

    this.comissoes.update((comissoes) => [
      ...comissoes,
      {
        operadoraId: operadora.id,
        operadoraNome: operadora.nome,
        planoId: plano.id,
        planoNome: plano.nome,
        tabelaComissaoId: tabela.id,
        tabelaComissaoNome: tabela.nome,
      },
    ]);
    this.novoPlanoId.set('');
  }

  protected removerVinculo(planoId: number): void {
    this.comissoes.update((comissoes) =>
      comissoes.filter((comissao) => comissao.planoId !== planoId),
    );
  }

  protected aoDigitarCpf(evento: Event): void {
    const campo = evento.target as HTMLInputElement;
    const cpf = mascararCpf(campo.value);
    campo.value = cpf;
    this.dados.update((atuais) => ({ ...atuais, cpf }));
  }

  protected aoDigitarTelefone(evento: Event): void {
    const campo = evento.target as HTMLInputElement;
    const telefone = mascararTelefone(campo.value);
    campo.value = telefone;
    this.dados.update((atuais) => ({ ...atuais, telefone }));
  }

  protected async enviar(evento: Event): Promise<void> {
    evento.preventDefault();
    if (!this.podeSalvar()) {
      return;
    }

    this.formulario().markAsTouched();
    this.erro.set(null);

    if (this.formulario().invalid()) {
      return;
    }

    const problema = this.criticar();
    if (problema) {
      this.erro.set(problema);
      return;
    }

    this.salvando.set(true);
    try {
      const id = this.id();
      const requisicao = this.montarRequisicao();

      if (id === undefined) {
        const salvo = await firstValueFrom(this.servicoDeVendedores.criar(requisicao));
        this.servicoDeAvisos.sucesso(`Vendedor salvo com sucesso com o login ${salvo.login}!`);
      } else {
        await firstValueFrom(this.servicoDeVendedores.atualizar(id, requisicao));
        this.servicoDeAvisos.sucesso('Vendedor salvo com sucesso!');
      }

      this.aoSalvar()?.();
      this.servicoDeAbas.fechar(this.idDaAba());
    } catch (falha) {
      this.erro.set(falha instanceof Error ? falha.message : 'Não foi possível salvar!');
    } finally {
      this.salvando.set(false);
    }
  }

  protected cancelar(): void {
    this.servicoDeAbas.fechar(this.idDaAba());
  }

  private criticar(): string | null {
    const dados = this.dados();

    if (somenteDigitos(dados.cpf).length !== 11) {
      return CPF_INVALIDO;
    }

    const telefone = somenteDigitos(dados.telefone);
    if (telefone.length > 0 && telefone.length < 10) {
      return TELEFONE_INVALIDO;
    }

    return null;
  }

  private montarRequisicao(): VendedorRequisicao {
    const dados = this.dados();
    const texto = (valor: string): string | null => valor.trim() || null;

    return {
      agencia: texto(dados.agencia),
      ativo: dados.ativo,
      bancoId: dados.bancoId,
      comissoes: this.comissoes().map((comissao) => ({
        planoId: comissao.planoId,
        tabelaComissaoId: comissao.tabelaComissaoId,
      })),
      conta: texto(dados.conta),
      cpf: somenteDigitos(dados.cpf),
      email: texto(dados.email),
      nome: dados.nome.trim(),
      pix: texto(dados.pix),
      telefone: somenteDigitos(dados.telefone) || null,
    };
  }
}
