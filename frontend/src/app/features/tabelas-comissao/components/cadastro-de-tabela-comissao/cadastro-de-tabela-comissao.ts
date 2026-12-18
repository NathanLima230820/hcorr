import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { form, FormField, maxLength, required } from '@angular/forms/signals';
import { firstValueFrom } from 'rxjs';

import { ServicoDeAbas } from '../../../../core/abas/servico-de-abas';
import { ServicoDeAvisos } from '../../../../core/avisos/servico-de-avisos';
import { ServicoDePermissoes } from '../../../../core/permissoes/servico-de-permissoes';
import {
  mascararPercentual,
  numeroDoPercentual,
  textoDoPercentual,
} from '../../../../shared/formatadores/percentual';
import {
  LINHAS_PADRAO,
  TabelaComissaoEdicao,
  TabelaComissaoRequisicao,
} from '../../models/tabela-comissao';
import { ServicoDeTabelasComissao } from '../../services/servico-de-tabelas-comissao';

interface ParcelaEditada {
  readonly corretora: string;
  readonly vendedor: string;
}

interface LinhaDaParcela extends ParcelaEditada {
  readonly indice: number;
  readonly rotulo: string;
  readonly vitalicio: boolean;
}

type ColunaDoPercentual = keyof ParcelaEditada;

const LIMITE_DA_CORRETORA = 1000;
const LIMITE_DO_VENDEDOR = 100;
const MAXIMO_DE_LINHAS = 30;

function parcelasPadrao(): ParcelaEditada[] {
  return Array.from({ length: LINHAS_PADRAO }, () => ({ corretora: '', vendedor: '' }));
}

@Component({
  imports: [FormField],
  selector: 'hcorr-cadastro-de-tabela-comissao',
  templateUrl: './cadastro-de-tabela-comissao.html',
})
export class CadastroDeTabelaComissao implements OnInit {
  private readonly servicoDeAbas = inject(ServicoDeAbas);
  private readonly servicoDeAvisos = inject(ServicoDeAvisos);
  private readonly servicoDePermissoes = inject(ServicoDePermissoes);
  private readonly servicoDeTabelasComissao = inject(ServicoDeTabelasComissao);

  readonly aoSalvar = input<() => void>();
  readonly id = input<number>();
  readonly idDaAba = input.required<string>();

  protected readonly dados = signal({ ativo: true, nome: '', vigenciaFim: '', vigenciaInicio: '' });

  protected readonly formulario = form(this.dados, (caminho) => {
    required(caminho.nome);
    maxLength(caminho.nome, 120);
    required(caminho.vigenciaInicio);
  });

  protected readonly carregando = signal(false);
  protected readonly erro = signal<string | null>(null);
  protected readonly parcelas = signal<ParcelaEditada[]>(parcelasPadrao());
  protected readonly salvando = signal(false);

  protected readonly edicao = computed(() => this.id() !== undefined);

  protected readonly podeSalvar = computed(() =>
    this.servicoDePermissoes.pode('TABELAS_COMISSAO', this.edicao() ? 'ALTERACAO' : 'INCLUSAO'),
  );

  protected readonly titulo = computed(() => {
    if (!this.edicao()) {
      return 'Nova tabela de comissão';
    }
    return this.podeSalvar() ? 'Editar tabela de comissão' : 'Visualizar tabela de comissão';
  });

  protected readonly linhas = computed<LinhaDaParcela[]>(() => {
    const parcelas = this.parcelas();
    return parcelas.map((parcela, indice) => {
      const vitalicio = indice === parcelas.length - 1;
      return {
        ...parcela,
        indice,
        rotulo: vitalicio ? 'Vitalício' : `${indice + 1}ª parcela`,
        vitalicio,
      };
    });
  });

  protected readonly podeAdicionar = computed(() => this.parcelas().length < MAXIMO_DE_LINHAS);
  protected readonly podeRemover = computed(() => this.parcelas().length > 2);

  ngOnInit(): void {
    const id = this.id();
    if (id === undefined) {
      return;
    }

    this.carregando.set(true);
    this.servicoDeTabelasComissao.editar(id).subscribe({
      next: (tabela) => {
        this.preencher(tabela);
        this.carregando.set(false);
      },
      error: (falha: Error) => {
        this.erro.set(falha.message);
        this.carregando.set(false);
      },
    });
  }

  protected aoDigitarPercentual(indice: number, coluna: ColunaDoPercentual, evento: Event): void {
    const campo = evento.target as HTMLInputElement;
    const valor = mascararPercentual(campo.value);
    campo.value = valor;
    this.parcelas.update((parcelas) =>
      parcelas.map((parcela, posicao) =>
        posicao === indice ? { ...parcela, [coluna]: valor } : parcela,
      ),
    );
  }

  protected adicionarParcela(): void {
    if (!this.podeAdicionar()) {
      return;
    }
    this.parcelas.update((parcelas) => [
      ...parcelas.slice(0, -1),
      { corretora: '', vendedor: '' },
      parcelas[parcelas.length - 1],
    ]);
  }

  protected removerParcela(indice: number): void {
    if (!this.podeRemover()) {
      return;
    }
    this.parcelas.update((parcelas) => parcelas.filter((_parcela, posicao) => posicao !== indice));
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
        await firstValueFrom(this.servicoDeTabelasComissao.criar(requisicao));
      } else {
        await firstValueFrom(this.servicoDeTabelasComissao.atualizar(id, requisicao));
      }

      this.aoSalvar()?.();
      this.servicoDeAvisos.sucesso('Tabela de comissão salva com sucesso!');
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

  private preencher(tabela: TabelaComissaoEdicao): void {
    this.dados.set({
      ativo: tabela.ativo,
      nome: tabela.nome,
      vigenciaFim: tabela.vigenciaFim ?? '',
      vigenciaInicio: tabela.vigenciaInicio,
    });
    this.parcelas.set(
      tabela.parcelas.map((parcela) => ({
        corretora: textoDoPercentual(parcela.percentualCorretora),
        vendedor: textoDoPercentual(parcela.percentualVendedor),
      })),
    );
  }

  private criticar(): string | null {
    const dados = this.dados();
    if (dados.vigenciaFim && dados.vigenciaFim < dados.vigenciaInicio) {
      return 'O fim da vigência não pode ser antes do início!';
    }

    for (const linha of this.linhas()) {
      if (!linha.corretora || !linha.vendedor) {
        return `Informe os dois percentuais da linha ${linha.rotulo}!`;
      }
      if ((numeroDoPercentual(linha.corretora) ?? 0) > LIMITE_DA_CORRETORA) {
        return `O percentual da corretora em ${linha.rotulo} deve ser até 1.000%!`;
      }
      if ((numeroDoPercentual(linha.vendedor) ?? 0) > LIMITE_DO_VENDEDOR) {
        return `O percentual do vendedor em ${linha.rotulo} deve ser até 100%!`;
      }
    }
    return null;
  }

  private montarRequisicao(): TabelaComissaoRequisicao {
    const dados = this.dados();

    return {
      ativo: dados.ativo,
      nome: dados.nome.trim(),
      parcelas: this.parcelas().map((parcela) => ({
        percentualCorretora: numeroDoPercentual(parcela.corretora) ?? 0,
        percentualVendedor: numeroDoPercentual(parcela.vendedor) ?? 0,
      })),
      vigenciaFim: dados.vigenciaFim || null,
      vigenciaInicio: dados.vigenciaInicio,
    };
  }
}
