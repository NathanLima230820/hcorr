export interface FiltroDeTabelasComissao {
  readonly apenasAtivos: boolean;
  readonly termo: string;
}

export interface TabelaComissao {
  readonly ativo: boolean;
  readonly id: number;
  readonly nome: string;
  readonly vigenciaFim: string | null;
  readonly vigenciaInicio: string;
}

export interface ParcelaDaComissao {
  readonly numero: number | null;
  readonly percentualCorretora: number;
  readonly percentualVendedor: number;
  readonly vitalicio: boolean;
}

export interface TabelaComissaoEdicao {
  readonly ativo: boolean;
  readonly id: number;
  readonly nome: string;
  readonly parcelas: readonly ParcelaDaComissao[];
  readonly vigenciaFim: string | null;
  readonly vigenciaInicio: string;
}

export interface TabelaComissaoRequisicao {
  readonly ativo: boolean;
  readonly nome: string;
  readonly parcelas: readonly {
    readonly percentualCorretora: number;
    readonly percentualVendedor: number;
  }[];
  readonly vigenciaFim: string | null;
  readonly vigenciaInicio: string;
}

export interface TabelaComissaoSalva {
  readonly ativo: boolean;
  readonly id: number;
  readonly nome: string;
}

export const LINHAS_PADRAO = 3;
