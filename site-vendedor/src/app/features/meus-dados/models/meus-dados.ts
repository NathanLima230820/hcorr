export interface MeusDados {
  readonly agencia: string | null;
  readonly bancoId: number | null;
  readonly bancoNome: string | null;
  readonly conta: string | null;
  readonly cpf: string;
  readonly email: string | null;
  readonly login: string;
  readonly nome: string;
  readonly pix: string | null;
  readonly telefone: string | null;
}

export interface MeusDadosRequisicao {
  readonly agencia: string | null;
  readonly bancoId: number | null;
  readonly conta: string | null;
  readonly email: string | null;
  readonly pix: string | null;
  readonly telefone: string | null;
}

export interface BancoDaSelecao {
  readonly codigo: string;
  readonly id: number;
  readonly nome: string;
}
