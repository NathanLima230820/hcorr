export interface FiltroDeBancos {
  readonly apenasAtivos: boolean;
  readonly termo: string;
}

export interface Banco {
  readonly ativo: boolean;
  readonly codigo: string;
  readonly id: number;
  readonly nome: string;
}

export interface BancoRequisicao {
  readonly ativo: boolean;
  readonly codigo: string;
  readonly nome: string;
}
