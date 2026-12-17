export interface FiltroDeUsuarios {
  readonly apenasAtivos: boolean;
  readonly termo: string;
}

export interface PerfilDaSelecao {
  readonly id: number;
  readonly nome: string;
}

export interface Usuario {
  readonly ativo: boolean;
  readonly cpf: string | null;
  readonly id: number;
  readonly login: string;
  readonly nome: string;
  readonly perfilAcessoNome: string;
}

export interface UsuarioEdicao {
  readonly administrador: boolean;
  readonly ativo: boolean;
  readonly cpf: string | null;
  readonly id: number;
  readonly login: string;
  readonly nome: string;
  readonly perfilAcessoId: number | null;
  readonly perfilAcessoNome: string | null;
  readonly vendedor: boolean;
}

export interface UsuarioRequisicao {
  readonly ativo: boolean;
  readonly cpf: string | null;
  readonly login: string;
  readonly nome: string;
  readonly perfilAcessoId: number | null;
  readonly senha?: string;
}

export interface UsuarioSalvo {
  readonly ativo: boolean;
  readonly cpf: string | null;
  readonly id: number;
  readonly login: string;
  readonly nome: string;
  readonly perfilAcessoId: number | null;
}
