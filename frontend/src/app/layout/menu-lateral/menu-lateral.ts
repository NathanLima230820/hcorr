import { Component, computed, inject } from '@angular/core';

import { DefinicaoDeAba } from '../../core/abas/aba';
import { CATALOGO_DE_ABAS } from '../../core/abas/catalogo-de-abas';
import { ServicoDeAbas } from '../../core/abas/servico-de-abas';
import { ServicoDePermissoes } from '../../core/permissoes/servico-de-permissoes';

@Component({
  selector: 'hcorr-menu-lateral',
  templateUrl: './menu-lateral.html',
})
export class MenuLateral {
  private readonly servicoDeAbas = inject(ServicoDeAbas);
  private readonly servicoDePermissoes = inject(ServicoDePermissoes);

  protected readonly catalogo = computed(() =>
    CATALOGO_DE_ABAS.filter(
      (definicao) =>
        !definicao.fixa &&
        (!definicao.menu || this.servicoDePermissoes.pode(definicao.menu, 'ACESSO')),
    ),
  );

  protected abrir(definicao: DefinicaoDeAba): void {
    void this.servicoDeAbas.abrir(definicao);
  }
}
