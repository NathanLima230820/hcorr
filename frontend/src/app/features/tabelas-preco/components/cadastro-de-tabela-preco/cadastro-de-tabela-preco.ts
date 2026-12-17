import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { form, FormField, maxLength, required } from '@angular/forms/signals';
import { firstValueFrom, forkJoin, of } from 'rxjs';

import { ServicoDeAbas } from '../../../../core/abas/servico-de-abas';
import { ServicoDeAvisos } from '../../../../core/avisos/servico-de-avisos';
import { ServicoDePermissoes } from '../../../../core/permissoes/servico-de-permissoes';
import { mascararMoeda, numeroDaMoeda, textoDaMoeda } from '../../../../shared/formatadores/moeda';
import {
  FAIXAS_DA_ANS,
  OperadoraDaSelecao,
  PlanoDaTabela,
  ROTULO_DA_ACOMODACAO,
  TabelaPrecoEdicao,
  TabelaPrecoRequisicao,
} from '../../models/tabela-preco';
import { ServicoDeTabelasPreco } from '../../services/servico-de-tabelas-preco';

interface FaixaEditada {
  readonly idadeFinal: string;
  readonly valores: Readonly<Record<number, string>>;
}

interface LinhaDaFaixa {
  readonly idadeFinal: string;
  readonly inicio: number;
  readonly numero: number;
  readonly texto: string;
  readonly ultima: boolean;
  readonly valores: Readonly<Record<number, string>>;
}

const IDADE_MAXIMA = 130;

function faixasDaAns(): FaixaEditada[] {
  return FAIXAS_DA_ANS.map((fim) => ({ idadeFinal: fim === null ? '' : String(fim), valores: {} }));
}

@Component({
  imports: [FormField],
  selector: 'hcorr-cadastro-de-tabela-preco',
  templateUrl: './cadastro-de-tabela-preco.html',
})
export class CadastroDeTabelaPreco implements OnInit {
  private readonly servicoDeAbas = inject(ServicoDeAbas);
  private readonly servicoDeAvisos = inject(ServicoDeAvisos);
  private readonly servicoDePermissoes = inject(ServicoDePermissoes);
  private readonly servicoDeTabelasPreco = inject(ServicoDeTabelasPreco);

  readonly aoSalvar = input<() => void>();
  readonly id = input<number>();
  readonly idDaAba = input.required<string>();

  protected readonly dados = signal({ ativo: true, nome: '', vigenciaFim: '', vigenciaInicio: '' });

  protected readonly formulario = form(this.dados, (caminho) => {
    required(caminho.nome);
    maxLength(caminho.nome, 120);
    required(caminho.vigenciaInicio);
  });

  protected readonly carregando = signal(true);
  protected readonly carregandoPlanos = signal(false);
  protected readonly erro = signal<string | null>(null);
  protected readonly faixas = signal<FaixaEditada[]>(faixasDaAns());
  protected readonly operadoraId = signal('');
  protected readonly operadoras = signal<OperadoraDaSelecao[]>([]);
  protected readonly planosDisponiveis = signal<PlanoDaTabela[]>([]);
  protected readonly salvando = signal(false);
  protected readonly selecionados = signal<number[]>([]);

  protected readonly rotuloDaAcomodacao = ROTULO_DA_ACOMODACAO;

  protected readonly edicao = computed(() => this.id() !== undefined);
  protected readonly semOperadora = computed(() => this.operadoraId() === '');

  protected readonly podeSalvar = computed(() =>
    this.servicoDePermissoes.pode('TABELAS_PRECO', this.edicao() ? 'ALTERACAO' : 'INCLUSAO'),
  );

  protected readonly titulo = computed(() => {
    if (!this.edicao()) {
      return 'Nova tabela de preço';
    }
    return this.podeSalvar() ? 'Editar tabela de preço' : 'Visualizar tabela de preço';
  });

  protected readonly colunas = computed(() => {
    const marcados = new Set(this.selecionados());
    return this.planosDisponiveis().filter((plano) => marcados.has(plano.id));
  });

  protected readonly linhas = computed<LinhaDaFaixa[]>(() => {
    const faixas = this.faixas();
    let inicio = 0;
    return faixas.map((faixa, indice) => {
      const ultima = indice === faixas.length - 1;
      const fim = Number(faixa.idadeFinal);
      const texto = ultima
        ? `${inicio} anos ou mais`
        : `${inicio} a ${faixa.idadeFinal || '?'} anos`;
      const linha: LinhaDaFaixa = {
        idadeFinal: faixa.idadeFinal,
        inicio,
        numero: indice + 1,
        texto,
        ultima,
        valores: faixa.valores,
      };
      inicio = Number.isInteger(fim) && faixa.idadeFinal !== '' ? fim + 1 : inicio + 1;
      return linha;
    });
  });

  ngOnInit(): void {
    const id = this.id();

    forkJoin({
      operadoras: this.servicoDeTabelasPreco.operadoras(),
      tabela: id === undefined ? of(null) : this.servicoDeTabelasPreco.editar(id),
    }).subscribe({
      next: ({ operadoras, tabela }) => {
        this.operadoras.set(operadoras);
        if (tabela) {
          this.preencher(tabela);
        }
        this.carregando.set(false);
      },
      error: (falha: Error) => {
        this.erro.set(falha.message);
        this.carregando.set(false);
      },
    });
  }

  protected operadoraEh(id: number): boolean {
    return this.operadoraId() === String(id);
  }

  protected planoMarcado(id: number): boolean {
    return this.selecionados().includes(id);
  }

  protected aoEscolherOperadora(evento: Event): void {
    const operadoraId = (evento.target as HTMLSelectElement).value;
    this.operadoraId.set(operadoraId);
    this.selecionados.set([]);
    this.planosDisponiveis.set([]);
    if (operadoraId) {
      this.carregarPlanos(Number(operadoraId), []);
    }
  }

  protected aoMarcarPlano(id: number, evento: Event): void {
    const marcado = (evento.target as HTMLInputElement).checked;
    this.selecionados.update((atuais) =>
      marcado ? [...atuais, id] : atuais.filter((selecionado) => selecionado !== id),
    );
  }

  protected aoDigitarIdadeFinal(indice: number, evento: Event): void {
    const campo = evento.target as HTMLInputElement;
    const idadeFinal = campo.value.replace(/\D/g, '').slice(0, 3);
    campo.value = idadeFinal;
    this.faixas.update((faixas) =>
      faixas.map((faixa, posicao) => (posicao === indice ? { ...faixa, idadeFinal } : faixa)),
    );
  }

  protected aoDigitarValor(indice: number, planoId: number, evento: Event): void {
    const campo = evento.target as HTMLInputElement;
    const valor = mascararMoeda(campo.value);
    campo.value = valor;
    this.faixas.update((faixas) =>
      faixas.map((faixa, posicao) =>
        posicao === indice ? { ...faixa, valores: { ...faixa.valores, [planoId]: valor } } : faixa,
      ),
    );
  }

  protected adicionarFaixa(): void {
    const linhas = this.linhas();
    const inicioDaUltima = linhas[linhas.length - 1].inicio;
    this.faixas.update((faixas) => [
      ...faixas.slice(0, -1),
      { idadeFinal: String(inicioDaUltima + 4), valores: {} },
      faixas[faixas.length - 1],
    ]);
  }

  protected removerFaixa(indice: number): void {
    this.faixas.update((faixas) => {
      if (faixas.length <= 1) {
        return faixas;
      }
      const restantes = faixas.filter((_faixa, posicao) => posicao !== indice);
      const ultima = restantes[restantes.length - 1];
      return [...restantes.slice(0, -1), { ...ultima, idadeFinal: '' }];
    });
  }

  protected restaurarFaixasDaAns(): void {
    this.faixas.update((faixas) =>
      faixasDaAns().map((faixa, indice) => ({ ...faixa, valores: faixas[indice]?.valores ?? {} })),
    );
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
        await firstValueFrom(this.servicoDeTabelasPreco.criar(requisicao));
      } else {
        await firstValueFrom(this.servicoDeTabelasPreco.atualizar(id, requisicao));
      }

      this.aoSalvar()?.();
      this.servicoDeAvisos.sucesso('Tabela de preço salva com sucesso!');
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

  private carregarPlanos(operadoraId: number, daTabela: readonly PlanoDaTabela[]): void {
    this.carregandoPlanos.set(true);
    this.servicoDeTabelasPreco.planos(operadoraId).subscribe({
      next: (planos) => {
        const ids = new Set(planos.map((plano) => plano.id));
        const extras = daTabela.filter((plano) => !ids.has(plano.id));
        this.planosDisponiveis.set(
          [...planos, ...extras].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')),
        );
        this.carregandoPlanos.set(false);
      },
      error: (falha: Error) => {
        this.erro.set(falha.message);
        this.carregandoPlanos.set(false);
      },
    });
  }

  private preencher(tabela: TabelaPrecoEdicao): void {
    this.dados.set({
      ativo: tabela.ativo,
      nome: tabela.nome,
      vigenciaFim: tabela.vigenciaFim ?? '',
      vigenciaInicio: tabela.vigenciaInicio,
    });
    this.operadoraId.set(String(tabela.operadoraId));
    if (!this.operadoras().some((operadora) => operadora.id === tabela.operadoraId)) {
      this.operadoras.update((atuais) => [
        { id: tabela.operadoraId, nome: `${tabela.operadoraNome} (inativa)` },
        ...atuais,
      ]);
    }
    this.planosDisponiveis.set([...tabela.planos]);
    this.selecionados.set(tabela.planos.map((plano) => plano.id));
    this.faixas.set(
      tabela.faixas.map((faixa) => ({
        idadeFinal: faixa.idadeFinal === null ? '' : String(faixa.idadeFinal),
        valores: Object.fromEntries(
          faixa.valores.map((valor) => [valor.planoId, textoDaMoeda(valor.valor)]),
        ),
      })),
    );
    this.carregarPlanos(tabela.operadoraId, tabela.planos);
  }

  private criticar(): string | null {
    const dados = this.dados();
    if (this.semOperadora()) {
      return 'Selecione a operadora!';
    }
    if (dados.vigenciaFim && dados.vigenciaFim < dados.vigenciaInicio) {
      return 'O fim da vigência não pode ser antes do início!';
    }
    if (this.selecionados().length === 0) {
      return 'Selecione ao menos um plano!';
    }

    for (const linha of this.linhas()) {
      if (linha.ultima) {
        continue;
      }
      const fim = Number(linha.idadeFinal);
      if (linha.idadeFinal === '') {
        return `Informe a idade final da faixa ${linha.numero}!`;
      }
      if (fim < linha.inicio) {
        return `A faixa ${linha.numero} tem a idade final menor que a inicial!`;
      }
      if (fim >= IDADE_MAXIMA) {
        return `A idade final da faixa ${linha.numero} deve ser menor que ${IDADE_MAXIMA}!`;
      }
    }

    const planos = this.colunas();
    const faltando = this.linhas().some((linha) =>
      planos.some((plano) => !linha.valores[plano.id]),
    );
    return faltando ? 'Informe o valor de todos os planos em todas as faixas!' : null;
  }

  private montarRequisicao(): TabelaPrecoRequisicao {
    const dados = this.dados();
    const planos = this.colunas();

    return {
      ativo: dados.ativo,
      faixas: this.linhas().map((linha) => ({
        idadeFinal: linha.ultima ? null : Number(linha.idadeFinal),
        idadeInicial: linha.inicio,
        valores: planos.map((plano) => ({
          planoId: plano.id,
          valor: numeroDaMoeda(linha.valores[plano.id] ?? '') ?? 0,
        })),
      })),
      nome: dados.nome.trim(),
      operadoraId: Number(this.operadoraId()),
      planoIds: planos.map((plano) => plano.id),
      vigenciaFim: dados.vigenciaFim || null,
      vigenciaInicio: dados.vigenciaInicio,
    };
  }
}
