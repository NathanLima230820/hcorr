import { DefinicaoDeAba } from './aba';

export const CATALOGO_DE_ABAS: readonly DefinicaoDeAba[] = [
  {
    carregar: () => import('../../features/inicio/inicio').then((modulo) => modulo.Inicio),
    id: 'inicio',
    titulo: 'Início',
  },
];
