export interface FiltroDeUsuarios {
  readonly apenasAtivos: boolean;
  readonly termo: string;
}

export interface Usuario {
  readonly ativo: boolean;
  readonly cpf: string | null;
  readonly id: number;
  readonly login: string;
  readonly nome: string;
}

export interface UsuarioRequisicao {
  readonly ativo: boolean;
  readonly cpf: string | null;
  readonly login: string;
  readonly nome: string;
  readonly senha?: string;
}
