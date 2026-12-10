import { Menu } from '../../../core/permissoes/permissao';

export interface FiltroDePerfisAcesso {
  readonly apenasAtivos: boolean;
  readonly termo: string;
}

export interface PerfilAcesso {
  readonly ativo: boolean;
  readonly id: number;
  readonly nome: string;
}

export interface Permissao {
  readonly alteracao: boolean;
  readonly exclusao: boolean;
  readonly inclusao: boolean;
  readonly leitura: boolean;
  readonly menu: Menu;
}

export type OperacaoDaPermissao = 'alteracao' | 'exclusao' | 'inclusao' | 'leitura';

export interface PerfilAcessoEdicao {
  readonly ativo: boolean;
  readonly id: number;
  readonly nome: string;
  readonly permissoes: readonly Permissao[];
}

export interface PerfilAcessoRequisicao {
  readonly ativo: boolean;
  readonly nome: string;
  readonly permissoes: readonly Permissao[];
}
