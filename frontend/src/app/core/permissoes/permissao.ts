export type Menu =
  | 'BANCOS'
  | 'CLIENTES'
  | 'OPERADORAS'
  | 'PARAMETROS_GERAIS'
  | 'PERFIS_ACESSO'
  | 'PLANOS'
  | 'TABELAS_COMISSAO'
  | 'TABELAS_PRECO'
  | 'USUARIOS'
  | 'VENDEDORES';

export type Operacao = 'ACESSO' | 'ALTERACAO' | 'EXCLUSAO' | 'INCLUSAO' | 'LEITURA';

export interface DefinicaoDeMenu {
  readonly menu: Menu;
  readonly titulo: string;
}

export const MENUS: readonly DefinicaoDeMenu[] = [
  { menu: 'BANCOS', titulo: 'Bancos' },
  { menu: 'CLIENTES', titulo: 'Clientes' },
  { menu: 'OPERADORAS', titulo: 'Operadoras' },
  { menu: 'PARAMETROS_GERAIS', titulo: 'Parâmetros gerais' },
  { menu: 'PERFIS_ACESSO', titulo: 'Perfis de acesso' },
  { menu: 'PLANOS', titulo: 'Planos' },
  { menu: 'TABELAS_COMISSAO', titulo: 'Tabelas de comissão' },
  { menu: 'TABELAS_PRECO', titulo: 'Tabelas de preço' },
  { menu: 'USUARIOS', titulo: 'Usuários' },
  { menu: 'VENDEDORES', titulo: 'Vendedores' },
];
