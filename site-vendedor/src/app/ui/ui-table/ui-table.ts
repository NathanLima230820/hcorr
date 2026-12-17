import {
  AfterViewInit,
  Component,
  computed,
  ElementRef,
  input,
  OnDestroy,
  output,
  viewChild,
} from '@angular/core';

import { TomDoIcone } from '../ui-icone/icone';
import { UiIcone } from '../ui-icone/ui-icone';
import { AcaoDaTabela, AlinhamentoDaColuna, ColunaDaTabela } from './coluna-da-tabela';

const CLASSES_DE_ALINHAMENTO: Record<AlinhamentoDaColuna, string> = {
  centro: 'text-center',
  fim: 'text-right',
  inicio: 'text-left',
};

@Component({
  host: { class: 'block h-full' },
  imports: [UiIcone],
  selector: 'hcorr-ui-table',
  templateUrl: './ui-table.html',
})
export class UiTable<T> implements AfterViewInit, OnDestroy {
  private observador: IntersectionObserver | null = null;

  readonly acoes = input<readonly AcaoDaTabela<T>[]>([]);
  readonly carregando = input(false);
  readonly colunas = input.required<readonly ColunaDaTabela<T>[]>();
  readonly linhas = input.required<readonly T[]>();
  readonly rotulo = input.required<string>();
  readonly temMais = input(false);
  readonly total = input<number | null>(null);

  readonly carregarMais = output<void>();

  protected readonly rolagem = viewChild<ElementRef<HTMLElement>>('rolagem');
  protected readonly sentinela = viewChild<ElementRef<HTMLElement>>('sentinela');

  protected readonly quantidadeDeColunas = computed(
    () => this.colunas().length + this.acoes().length,
  );

  ngAfterViewInit(): void {
    const sentinela = this.sentinela()?.nativeElement;

    if (!sentinela || typeof IntersectionObserver === 'undefined') {
      return;
    }

    this.observador = new IntersectionObserver(
      (entradas) => {
        if (entradas.some((entrada) => entrada.isIntersecting)) {
          this.pedirMais();
        }
      },
      { root: this.rolagem()?.nativeElement ?? null, rootMargin: '200px' },
    );
    this.observador.observe(sentinela);
  }

  ngOnDestroy(): void {
    this.observador?.disconnect();
    this.observador = null;
  }

  protected classeDe(coluna: ColunaDaTabela<T>): string {
    return CLASSES_DE_ALINHAMENTO[coluna.alinhamento ?? 'inicio'];
  }

  protected tomDa(acao: AcaoDaTabela<T>): TomDoIcone {
    return acao.tom ?? 'primario';
  }

  protected pedirMais(): void {
    if (this.carregando() || !this.temMais()) {
      return;
    }
    this.carregarMais.emit();
  }
}
