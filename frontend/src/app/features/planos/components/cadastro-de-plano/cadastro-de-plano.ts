import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { form, FormField, maxLength, required } from '@angular/forms/signals';
import { firstValueFrom, forkJoin, of } from 'rxjs';

import { ServicoDeAbas } from '../../../../core/abas/servico-de-abas';
import { ServicoDeAvisos } from '../../../../core/avisos/servico-de-avisos';
import { ServicoDePermissoes } from '../../../../core/permissoes/servico-de-permissoes';
import {
  Acomodacao,
  OperadoraDaSelecao,
  PlanoEdicao,
  PlanoRequisicao,
  ROTULO_DA_ACOMODACAO,
} from '../../models/plano';
import { ServicoDePlanos } from '../../services/servico-de-planos';

const CODIGO_ANS_INVALIDO = 'O código na ANS deve ter de 1 a 10 dígitos!';

interface DadosDoPlano {
  readonly acomodacao: Acomodacao | '';
  readonly ativo: boolean;
  readonly codigoAns: string;
  readonly nome: string;
  readonly operadoraId: string;
}

@Component({
  imports: [FormField],
  selector: 'hcorr-cadastro-de-plano',
  templateUrl: './cadastro-de-plano.html',
})
export class CadastroDePlano implements OnInit {
  private readonly servicoDeAbas = inject(ServicoDeAbas);
  private readonly servicoDeAvisos = inject(ServicoDeAvisos);
  private readonly servicoDePermissoes = inject(ServicoDePermissoes);
  private readonly servicoDePlanos = inject(ServicoDePlanos);

  readonly aoSalvar = input<() => void>();
  readonly id = input<number>();
  readonly idDaAba = input.required<string>();

  protected readonly dados = signal<DadosDoPlano>({
    acomodacao: '',
    ativo: true,
    codigoAns: '',
    nome: '',
    operadoraId: '',
  });

  protected readonly formulario = form(this.dados, (caminho) => {
    required(caminho.acomodacao);
    required(caminho.codigoAns);
    maxLength(caminho.codigoAns, 10);
    required(caminho.nome);
    maxLength(caminho.nome, 120);
    required(caminho.operadoraId);
  });

  protected readonly carregando = signal(true);
  protected readonly erro = signal<string | null>(null);
  protected readonly salvando = signal(false);

  private readonly ativas = signal<OperadoraDaSelecao[]>([]);
  private readonly operadoraAtual = signal<OperadoraDaSelecao | null>(null);

  protected readonly edicao = computed(() => this.id() !== undefined);

  protected readonly podeSalvar = computed(() =>
    this.servicoDePermissoes.pode('PLANOS', this.edicao() ? 'ALTERACAO' : 'INCLUSAO'),
  );

  protected readonly titulo = computed(() => {
    if (!this.edicao()) {
      return 'Novo plano';
    }
    return this.podeSalvar() ? 'Editar plano' : 'Visualizar plano';
  });
  protected readonly semOperadora = computed(() => this.dados().operadoraId === '');

  protected readonly acomodacoes: readonly {
    readonly rotulo: string;
    readonly valor: Acomodacao;
  }[] = [
    { rotulo: ROTULO_DA_ACOMODACAO.ENFERMARIA, valor: 'ENFERMARIA' },
    { rotulo: ROTULO_DA_ACOMODACAO.APARTAMENTO, valor: 'APARTAMENTO' },
    { rotulo: ROTULO_DA_ACOMODACAO.AMBULATORIAL, valor: 'AMBULATORIAL' },
  ];

  protected readonly opcoes = computed(() => {
    const ativas = this.ativas();
    const atual = this.operadoraAtual();
    if (!atual || ativas.some((operadora) => operadora.id === atual.id)) {
      return ativas;
    }
    return [{ id: atual.id, nome: `${atual.nome} (inativa)` }, ...ativas];
  });

  ngOnInit(): void {
    const id = this.id();

    forkJoin({
      operadoras: this.servicoDePlanos.operadoras(),
      plano: id === undefined ? of(null) : this.servicoDePlanos.editar(id),
    }).subscribe({
      next: ({ operadoras, plano }) => {
        this.ativas.set(operadoras);
        if (plano) {
          this.preencher(plano);
        }
        this.carregando.set(false);
      },
      error: (falha: Error) => {
        this.erro.set(falha.message);
        this.carregando.set(false);
      },
    });
  }

  protected selecionadaEh(id: number): boolean {
    return this.dados().operadoraId === String(id);
  }

  protected acomodacaoEh(valor: Acomodacao): boolean {
    return this.dados().acomodacao === valor;
  }

  protected aoEscolherAcomodacao(acomodacao: Acomodacao): void {
    this.dados.update((atuais) => ({ ...atuais, acomodacao }));
    this.formulario.acomodacao().markAsTouched();
  }

  protected aoEscolherOperadora(evento: Event): void {
    const operadoraId = (evento.target as HTMLSelectElement).value;
    this.dados.update((atuais) => ({ ...atuais, operadoraId }));
    this.formulario.operadoraId().markAsTouched();
  }

  protected async enviar(evento: Event): Promise<void> {
    evento.preventDefault();
    if (!this.podeSalvar()) {
      return;
    }

    this.formulario().markAsTouched();
    this.erro.set(null);

    const acomodacao = this.dados().acomodacao;
    if (this.formulario().invalid() || !acomodacao) {
      return;
    }

    if (!/^\d{1,10}$/.test(this.dados().codigoAns.trim())) {
      this.erro.set(CODIGO_ANS_INVALIDO);
      return;
    }

    this.salvando.set(true);
    try {
      const id = this.id();
      const requisicao = this.montarRequisicao(acomodacao);

      if (id === undefined) {
        await firstValueFrom(this.servicoDePlanos.criar(requisicao));
      } else {
        await firstValueFrom(this.servicoDePlanos.atualizar(id, requisicao));
      }

      this.aoSalvar()?.();
      this.servicoDeAvisos.sucesso('Plano salvo com sucesso!');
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

  private preencher(plano: PlanoEdicao): void {
    this.operadoraAtual.set({ id: plano.operadoraId, nome: plano.operadoraNome });
    this.dados.set({
      acomodacao: plano.acomodacao,
      ativo: plano.ativo,
      codigoAns: plano.codigoAns,
      nome: plano.nome,
      operadoraId: String(plano.operadoraId),
    });
  }

  private montarRequisicao(acomodacao: Acomodacao): PlanoRequisicao {
    const dados = this.dados();

    return {
      acomodacao,
      ativo: dados.ativo,
      codigoAns: dados.codigoAns.trim(),
      nome: dados.nome.trim(),
      operadoraId: Number(dados.operadoraId),
    };
  }
}
