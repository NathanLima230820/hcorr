export interface FiltroDeVendedores {
  readonly apenasAtivos: boolean;
  readonly termo: string;
}

export interface Vendedor {
  readonly ativo: boolean;
  readonly cpf: string;
  readonly id: number;
  readonly login: string;
  readonly nome: string;
  readonly telefone: string | null;
}

export interface VendedorEdicao {
  readonly agencia: string | null;
  readonly ativo: boolean;
  readonly bancoId: number | null;
  readonly bancoNome: string | null;
  readonly conta: string | null;
  readonly cpf: string;
  readonly email: string | null;
  readonly id: number;
  readonly login: string;
  readonly nome: string;
  readonly pix: string | null;
  readonly telefone: string | null;
}

export interface VendedorRequisicao {
  readonly agencia: string | null;
  readonly ativo: boolean;
  readonly bancoId: number | null;
  readonly conta: string | null;
  readonly cpf: string;
  readonly email: string | null;
  readonly nome: string;
  readonly pix: string | null;
  readonly telefone: string | null;
}

export interface VendedorSalvo {
  readonly ativo: boolean;
  readonly id: number;
  readonly login: string;
  readonly nome: string;
}

export interface BancoDaSelecao {
  readonly codigo: string;
  readonly id: number;
  readonly nome: string;
}
