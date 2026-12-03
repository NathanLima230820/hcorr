import { Component, inject } from '@angular/core';

import { ServicoDeAbas } from '../../core/abas/servico-de-abas';

@Component({
  selector: 'hcorr-barra-de-abas',
  templateUrl: './barra-de-abas.html',
})
export class BarraDeAbas {
  protected readonly servicoDeAbas = inject(ServicoDeAbas);
}
