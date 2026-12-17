import { Routes } from '@angular/router';

export const ROTAS: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'clientes' },
  {
    loadComponent: () => import('./features/clientes/clientes').then((modulo) => modulo.Clientes),
    path: 'clientes',
    title: 'Clientes | HCorr Vendedor',
  },
  {
    loadComponent: () =>
      import('./features/clientes/components/cadastro-de-cliente/cadastro-de-cliente').then(
        (modulo) => modulo.CadastroDeCliente,
      ),
    path: 'clientes/novo',
    title: 'Novo cliente | HCorr Vendedor',
  },
  {
    loadComponent: () =>
      import('./features/clientes/components/cadastro-de-cliente/cadastro-de-cliente').then(
        (modulo) => modulo.CadastroDeCliente,
      ),
    path: 'clientes/:id',
    title: 'Editar cliente | HCorr Vendedor',
  },
  {
    loadComponent: () =>
      import('./features/meus-dados/meus-dados').then((modulo) => modulo.MeusDados),
    path: 'meus-dados',
    title: 'Meus dados | HCorr Vendedor',
  },
  { path: '**', redirectTo: 'clientes' },
];
