import { Component, inject, output } from '@angular/core';

import { ServicoDeAutenticacao } from '../../core/autenticacao/servico-de-autenticacao';

@Component({
  selector: 'hcorr-cabecalho',
  templateUrl: './cabecalho.html',
})
export class Cabecalho {
  protected readonly servicoDeAutenticacao = inject(ServicoDeAutenticacao);

  readonly sair = output<void>();
}
