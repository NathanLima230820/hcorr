export interface FiltroDeOperadoras {
  readonly apenasAtivos: boolean;
  readonly termo: string;
}

export interface Operadora {
  readonly ativo: boolean;
  readonly cnpj: string;
  readonly codigoAns: string;
  readonly id: number;
  readonly nome: string;
}

export interface OperadoraRequisicao {
  readonly ativo: boolean;
  readonly cnpj: string;
  readonly codigoAns: string;
  readonly nome: string;
}
