import { Component, inject } from '@angular/core';

import { DefinicaoDeAba } from '../../core/abas/aba';
import { CATALOGO_DE_ABAS } from '../../core/abas/catalogo-de-abas';
import { ServicoDeAbas } from '../../core/abas/servico-de-abas';

@Component({
  selector: 'hcorr-menu-lateral',
  templateUrl: './menu-lateral.html',
})
export class MenuLateral {
  protected readonly catalogo = CATALOGO_DE_ABAS;

  private readonly servicoDeAbas = inject(ServicoDeAbas);

  protected abrir(definicao: DefinicaoDeAba): void {
    void this.servicoDeAbas.abrir(definicao);
  }
}
