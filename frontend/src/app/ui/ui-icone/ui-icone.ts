import { Component, computed, input } from '@angular/core';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import {
  faCheck,
  faEye,
  faPenToSquare,
  faPlus,
  faRotateRight,
  faTrashCan,
  faUser,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';

import { NomeDoIcone, TomDoIcone } from './icone';

const DEFINICOES: Record<NomeDoIcone, IconDefinition> = {
  atualizar: faRotateRight,
  editar: faPenToSquare,
  excluir: faTrashCan,
  nao: faXmark,
  novo: faPlus,
  sim: faCheck,
  usuario: faUser,
  visualizar: faEye,
};

const TONS: Record<TomDoIcone, string> = {
  herdado: '',
  neutro: 'text-slate-600',
  perigo: 'text-red-700',
  primario: 'text-sky-700',
  sucesso: 'text-emerald-600',
};

@Component({
  host: {
    '[attr.aria-hidden]': 'rotulo() ? null : "true"',
    '[attr.aria-label]': 'rotulo()',
    '[attr.role]': 'rotulo() ? "img" : null',
    '[class]': 'classe()',
  },
  imports: [FaIconComponent],
  selector: 'hcorr-ui-icone',
  template: '<fa-icon [icon]="definicao()" />',
})
export class UiIcone {
  readonly nome = input.required<NomeDoIcone>();
  readonly rotulo = input<string | null>(null);
  readonly tom = input<TomDoIcone>('herdado');

  protected readonly definicao = computed(() => DEFINICOES[this.nome()]);

  protected readonly classe = computed(() => {
    const tom = TONS[this.tom()];
    return tom ? `inline-flex ${tom}` : 'inline-flex';
  });
}
