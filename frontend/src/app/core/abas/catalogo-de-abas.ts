import { DefinicaoDeAba } from './aba';

export const CATALOGO_DE_ABAS: readonly DefinicaoDeAba[] = [
  {
    carregar: () => import('../../features/inicio/inicio').then((modulo) => modulo.Inicio),
    id: 'inicio',
    titulo: 'Início',
  },
  {
    carregar: () => import('../../features/usuarios/usuarios').then((modulo) => modulo.Usuarios),
    id: 'usuarios',
    titulo: 'Usuários',
  },
];
