import { Component, input, output } from '@angular/core';

import { UiModal } from '../ui-modal/ui-modal';

@Component({
  imports: [UiModal],
  selector: 'hcorr-ui-dialog',
  templateUrl: './ui-dialog.html',
})
export class UiDialog {
  readonly destrutivo = input(false);
  readonly mensagem = input.required<string>();
  readonly textoDeCancelamento = input('Cancelar');
  readonly textoDeConfirmacao = input('Confirmar');
  readonly titulo = input.required<string>();

  readonly cancelar = output<void>();
  readonly confirmar = output<void>();
}
