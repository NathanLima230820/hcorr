export type Acomodacao = 'AMBULATORIAL' | 'APARTAMENTO' | 'ENFERMARIA';

export const ROTULO_DA_ACOMODACAO: Readonly<Record<Acomodacao, string>> = {
  AMBULATORIAL: 'Ambulatorial',
  APARTAMENTO: 'Apartamento',
  ENFERMARIA: 'Enfermaria',
};

export const FAIXAS_DA_ANS: readonly (number | null)[] = [18, 23, 28, 33, 38, 43, 48, 53, 58, null];

export interface FiltroDeTabelasPreco {
  readonly apenasAtivos: boolean;
  readonly termo: string;
}

export interface TabelaPreco {
  readonly ativo: boolean;
  readonly id: number;
  readonly nome: string;
  readonly operadoraNome: string;
  readonly vigenciaFim: string | null;
  readonly vigenciaInicio: string;
}

export interface OperadoraDaSelecao {
  readonly id: number;
  readonly nome: string;
}

export interface PlanoDaTabela {
  readonly acomodacao: Acomodacao;
  readonly ativo: boolean;
  readonly codigoAns: string;
  readonly id: number;
  readonly nome: string;
}

export interface ValorDaFaixa {
  readonly planoId: number;
  readonly valor: number;
}

export interface FaixaDaTabela {
  readonly idadeFinal: number | null;
  readonly idadeInicial: number;
  readonly valores: readonly ValorDaFaixa[];
}

export interface TabelaPrecoEdicao {
  readonly ativo: boolean;
  readonly faixas: readonly FaixaDaTabela[];
  readonly id: number;
  readonly nome: string;
  readonly operadoraId: number;
  readonly operadoraNome: string;
  readonly planos: readonly PlanoDaTabela[];
  readonly vigenciaFim: string | null;
  readonly vigenciaInicio: string;
}

export interface TabelaPrecoRequisicao {
  readonly ativo: boolean;
  readonly faixas: readonly FaixaDaTabela[];
  readonly nome: string;
  readonly operadoraId: number;
  readonly planoIds: readonly number[];
  readonly vigenciaFim: string | null;
  readonly vigenciaInicio: string;
}

export interface TabelaPrecoSalva {
  readonly ativo: boolean;
  readonly id: number;
  readonly nome: string;
  readonly operadoraId: number;
}
