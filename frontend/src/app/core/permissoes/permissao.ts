export type Menu = 'CLIENTES' | 'OPERADORAS' | 'PERFIS_ACESSO' | 'PLANOS' | 'USUARIOS';

export type Operacao = 'ACESSO' | 'ALTERACAO' | 'EXCLUSAO' | 'INCLUSAO' | 'LEITURA';

export interface DefinicaoDeMenu {
  readonly menu: Menu;
  readonly titulo: string;
}

export const MENUS: readonly DefinicaoDeMenu[] = [
  { menu: 'CLIENTES', titulo: 'Clientes' },
  { menu: 'OPERADORAS', titulo: 'Operadoras' },
  { menu: 'PERFIS_ACESSO', titulo: 'Perfis de acesso' },
  { menu: 'PLANOS', titulo: 'Planos' },
  { menu: 'USUARIOS', titulo: 'Usuários' },
];
