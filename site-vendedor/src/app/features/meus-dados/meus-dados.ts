import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { email, form, FormField, maxLength } from '@angular/forms/signals';
import { firstValueFrom, forkJoin } from 'rxjs';

import { ServicoDeAvisos } from '../../core/avisos/servico-de-avisos';
import { formatarCpf, somenteDigitos } from '../../shared/formatadores/cpf';
import { mascararTelefone } from '../../shared/formatadores/telefone';
import { BancoDaSelecao, MeusDados as Dados, MeusDadosRequisicao } from './models/meus-dados';
import { ServicoDeMeusDados } from './services/servico-de-meus-dados';

const TELEFONE_INVALIDO = 'O telefone deve ter DDD e número!';

interface OpcaoDeBanco {
  readonly id: number;
  readonly rotulo: string;
}

@Component({
  imports: [FormField],
  selector: 'hcorr-meus-dados',
  templateUrl: './meus-dados.html',
})
export class MeusDados implements OnInit {
  private readonly servicoDeAvisos = inject(ServicoDeAvisos);
  private readonly servicoDeMeusDados = inject(ServicoDeMeusDados);

  protected readonly dados = signal({
    agencia: '',
    bancoId: null as number | null,
    conta: '',
    email: '',
    pix: '',
    telefone: '',
  });

  protected readonly formulario = form(this.dados, (caminho) => {
    maxLength(caminho.agencia, 20);
    maxLength(caminho.conta, 20);
    email(caminho.email);
    maxLength(caminho.email, 120);
    maxLength(caminho.pix, 120);
  });

  protected readonly bancos = signal<BancoDaSelecao[]>([]);
  protected readonly bancoAtual = signal<OpcaoDeBanco | null>(null);
  protected readonly carregando = signal(true);
  protected readonly erro = signal<string | null>(null);
  protected readonly fixos = signal<{ cpf: string; login: string; nome: string } | null>(null);
  protected readonly salvando = signal(false);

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
    forkJoin({
      bancos: this.servicoDeMeusDados.bancos(),
      dados: this.servicoDeMeusDados.editar(),
    }).subscribe({
      next: ({ bancos, dados }) => {
        this.bancos.set(bancos);
        this.preencher(dados);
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

  protected aoDigitarTelefone(evento: Event): void {
    const campo = evento.target as HTMLInputElement;
    const telefone = mascararTelefone(campo.value);
    campo.value = telefone;
    this.dados.update((atuais) => ({ ...atuais, telefone }));
  }

  protected async enviar(evento: Event): Promise<void> {
    evento.preventDefault();
    this.formulario().markAsTouched();
    this.erro.set(null);

    if (this.formulario().invalid()) {
      return;
    }

    const telefone = somenteDigitos(this.dados().telefone);
    if (telefone.length > 0 && telefone.length < 10) {
      this.erro.set(TELEFONE_INVALIDO);
      return;
    }

    this.salvando.set(true);
    try {
      const salvos = await firstValueFrom(
        this.servicoDeMeusDados.atualizar(this.montarRequisicao()),
      );
      this.preencher(salvos);
      this.servicoDeAvisos.sucesso('Seus dados foram salvos com sucesso!');
    } catch (falha) {
      this.erro.set(falha instanceof Error ? falha.message : 'Não foi possível salvar!');
    } finally {
      this.salvando.set(false);
    }
  }

  private preencher(dados: Dados): void {
    this.fixos.set({ cpf: formatarCpf(dados.cpf), login: dados.login, nome: dados.nome });
    this.bancoAtual.set(
      dados.bancoId !== null && dados.bancoNome !== null
        ? { id: dados.bancoId, rotulo: dados.bancoNome }
        : null,
    );
    this.dados.set({
      agencia: dados.agencia ?? '',
      bancoId: dados.bancoId,
      conta: dados.conta ?? '',
      email: dados.email ?? '',
      pix: dados.pix ?? '',
      telefone: mascararTelefone(dados.telefone ?? ''),
    });
  }

  private montarRequisicao(): MeusDadosRequisicao {
    const dados = this.dados();
    const texto = (valor: string): string | null => valor.trim() || null;

    return {
      agencia: texto(dados.agencia),
      bancoId: dados.bancoId,
      conta: texto(dados.conta),
      email: texto(dados.email),
      pix: texto(dados.pix),
      telefone: somenteDigitos(dados.telefone) || null,
    };
  }
}
