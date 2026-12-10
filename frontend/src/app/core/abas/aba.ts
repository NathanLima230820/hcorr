import { Type } from '@angular/core';

import { Menu } from '../permissoes/permissao';

export interface Aba {
  readonly componente: Type<unknown>;
  readonly dados?: Record<string, unknown>;
  readonly fixa: boolean;
  readonly id: string;
  readonly titulo: string;
}

export interface AberturaDeAba {
  readonly dados?: Record<string, unknown>;
  readonly id?: string;
  readonly titulo?: string;
}

export interface DefinicaoDeAba {
  readonly carregar: () => Promise<Type<unknown>>;
  readonly fixa?: boolean;
  readonly id: string;
  readonly menu?: Menu;
  readonly titulo: string;
}
