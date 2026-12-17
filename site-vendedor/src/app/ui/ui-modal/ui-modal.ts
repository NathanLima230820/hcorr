import { DOCUMENT } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  inject,
  input,
  OnDestroy,
  output,
} from '@angular/core';

const FOCALIZAVEIS =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

let sequencia = 0;

@Component({
  host: {
    '(keydown.escape)': 'aoPressionarEsc()',
    '(keydown.shift.tab)': 'aoPressionarTab($event, true)',
    '(keydown.tab)': 'aoPressionarTab($event, false)',
  },
  selector: 'hcorr-ui-modal',
  templateUrl: './ui-modal.html',
})
export class UiModal implements AfterViewInit, OnDestroy {
  private readonly documento = inject(DOCUMENT);
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef);
  private focoAnterior: HTMLElement | null = null;

  readonly fechavel = input(true);
  readonly titulo = input.required<string>();

  readonly fechar = output<void>();

  protected readonly idDoTitulo = `hcorr-modal-titulo-${(sequencia += 1)}`;

  ngAfterViewInit(): void {
    const ativo = this.documento.activeElement;
    this.focoAnterior = ativo instanceof HTMLElement ? ativo : null;
    this.focalizaveis()[0]?.focus();
  }

  ngOnDestroy(): void {
    this.focoAnterior?.focus();
  }

  protected aoPressionarEsc(): void {
    if (this.fechavel()) {
      this.fechar.emit();
    }
  }

  protected aoPressionarTab(evento: Event, paraTras: boolean): void {
    const elementos = this.focalizaveis();
    if (elementos.length === 0) {
      return;
    }

    const primeiro = elementos[0];
    const ultimo = elementos[elementos.length - 1];
    const ativo = this.documento.activeElement;

    if (!paraTras && ativo === ultimo) {
      evento.preventDefault();
      primeiro.focus();
      return;
    }

    if (paraTras && ativo === primeiro) {
      evento.preventDefault();
      ultimo.focus();
    }
  }

  private focalizaveis(): HTMLElement[] {
    return [...this.elemento.nativeElement.querySelectorAll<HTMLElement>(FOCALIZAVEIS)];
  }
}
