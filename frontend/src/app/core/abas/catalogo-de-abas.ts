import { DefinicaoDeAba } from './aba';

export const CATALOGO_DE_ABAS: readonly DefinicaoDeAba[] = [
  {
    carregar: () => import('../../features/inicio/inicio').then((modulo) => modulo.Inicio),
    fixa: true,
    id: 'inicio',
    titulo: 'Início',
  },
  {
    carregar: () => import('../../features/bancos/bancos').then((modulo) => modulo.Bancos),
    id: 'bancos',
    menu: 'BANCOS',
    titulo: 'Bancos',
  },
  {
    carregar: () => import('../../features/clientes/clientes').then((modulo) => modulo.Clientes),
    id: 'clientes',
    menu: 'CLIENTES',
    titulo: 'Clientes',
  },
  {
    carregar: () =>
      import('../../features/operadoras/operadoras').then((modulo) => modulo.Operadoras),
    id: 'operadoras',
    menu: 'OPERADORAS',
    titulo: 'Operadoras',
  },
  {
    carregar: () =>
      import('../../features/parametros-gerais/parametros-gerais').then(
        (modulo) => modulo.ParametrosGerais,
      ),
    id: 'parametros-gerais',
    menu: 'PARAMETROS_GERAIS',
    titulo: 'Parâmetros gerais',
  },
  {
    carregar: () =>
      import('../../features/perfis-acesso/perfis-acesso').then((modulo) => modulo.PerfisAcesso),
    id: 'perfis-acesso',
    menu: 'PERFIS_ACESSO',
    titulo: 'Perfis de acesso',
  },
  {
    carregar: () => import('../../features/planos/planos').then((modulo) => modulo.Planos),
    id: 'planos',
    menu: 'PLANOS',
    titulo: 'Planos',
  },
  {
    carregar: () =>
      import('../../features/tabelas-comissao/tabelas-comissao').then(
        (modulo) => modulo.TabelasComissao,
      ),
    id: 'tabelas-comissao',
    menu: 'TABELAS_COMISSAO',
    titulo: 'Tabelas de comissão',
  },
  {
    carregar: () =>
      import('../../features/tabelas-preco/tabelas-preco').then((modulo) => modulo.TabelasPreco),
    id: 'tabelas-preco',
    menu: 'TABELAS_PRECO',
    titulo: 'Tabelas de preço',
  },
  {
    carregar: () => import('../../features/usuarios/usuarios').then((modulo) => modulo.Usuarios),
    id: 'usuarios',
    menu: 'USUARIOS',
    titulo: 'Usuários',
  },
  {
    carregar: () =>
      import('../../features/vendedores/vendedores').then((modulo) => modulo.Vendedores),
    id: 'vendedores',
    menu: 'VENDEDORES',
    titulo: 'Vendedores',
  },
];
