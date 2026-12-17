export type Acomodacao = 'AMBULATORIAL' | 'APARTAMENTO' | 'ENFERMARIA';

export const ROTULO_DA_ACOMODACAO: Readonly<Record<Acomodacao, string>> = {
  AMBULATORIAL: 'Ambulatorial',
  APARTAMENTO: 'Apartamento',
  ENFERMARIA: 'Enfermaria',
};

export interface FiltroDePlanos {
  readonly apenasAtivos: boolean;
  readonly termo: string;
}

export interface OperadoraDaSelecao {
  readonly id: number;
  readonly nome: string;
}

export interface Plano {
  readonly acomodacao: Acomodacao;
  readonly ativo: boolean;
  readonly codigoAns: string;
  readonly id: number;
  readonly nome: string;
  readonly operadoraNome: string;
}

export interface PlanoEdicao {
  readonly acomodacao: Acomodacao;
  readonly ativo: boolean;
  readonly codigoAns: string;
  readonly id: number;
  readonly nome: string;
  readonly operadoraId: number;
  readonly operadoraNome: string;
}

export interface PlanoRequisicao {
  readonly acomodacao: Acomodacao;
  readonly ativo: boolean;
  readonly codigoAns: string;
  readonly nome: string;
  readonly operadoraId: number;
}

export interface PlanoSalvo {
  readonly acomodacao: Acomodacao;
  readonly ativo: boolean;
  readonly codigoAns: string;
  readonly id: number;
  readonly nome: string;
  readonly operadoraId: number;
}
