import {
  afterNextRender,
  Component,
  ElementRef,
  inject,
  Injector,
  output,
  signal,
  viewChild,
} from '@angular/core';

import { ServicoDeAutenticacao } from '../../core/autenticacao/servico-de-autenticacao';
import { ServicoDeVersao } from '../../core/sistema/servico-de-versao';
import { ServicoDeTema } from '../../core/tema/servico-de-tema';
import { UiIcone } from '../../ui/ui-icone/ui-icone';

@Component({
  host: {
    '(document:click)': 'aoClicarNaPagina($event)',
    '(document:keydown.escape)': 'aoApertarEsc()',
  },
  imports: [UiIcone],
  selector: 'hcorr-cabecalho',
  templateUrl: './cabecalho.html',
})
export class Cabecalho {
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);

  protected readonly servicoDeAutenticacao = inject(ServicoDeAutenticacao);
  protected readonly servicoDeTema = inject(ServicoDeTema);
  protected readonly servicoDeVersao = inject(ServicoDeVersao);

  protected readonly aberto = signal(false);

  private readonly botaoDoUsuario = viewChild.required<ElementRef<HTMLButtonElement>>('botao');
  private readonly botaoSair = viewChild<ElementRef<HTMLButtonElement>>('botaoSair');

  readonly sair = output<void>();

  protected alternar(): void {
    if (this.aberto()) {
      this.fechar(true);
      return;
    }

    this.servicoDeVersao.carregar();
    this.aberto.set(true);
    afterNextRender(() => this.botaoSair()?.nativeElement.focus(), { injector: this.injector });
  }

  protected aoClicarNaPagina(evento: MouseEvent): void {
    if (this.aberto() && !this.elemento.nativeElement.contains(evento.target as Node)) {
      this.fechar(false);
    }
  }

  protected aoApertarEsc(): void {
    if (this.aberto()) {
      this.fechar(true);
    }
  }

  protected aoSair(): void {
    this.aberto.set(false);
    this.sair.emit();
  }

  private fechar(devolverFoco: boolean): void {
    this.aberto.set(false);
    if (devolverFoco) {
      this.botaoDoUsuario().nativeElement.focus();
    }
  }
}
