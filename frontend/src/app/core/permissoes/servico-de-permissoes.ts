import { computed, inject, Service } from '@angular/core';

import { ServicoDeAutenticacao } from '../autenticacao/servico-de-autenticacao';
import { Menu, Operacao } from './permissao';

@Service()
export class ServicoDePermissoes {
  private readonly servicoDeAutenticacao = inject(ServicoDeAutenticacao);

  private readonly concedidas = computed(
    () => new Set(this.servicoDeAutenticacao.sessao()?.permissoes ?? []),
  );

  pode(menu: Menu, operacao: Operacao): boolean {
    return this.concedidas().has(`${menu}:${operacao}`);
  }
}
