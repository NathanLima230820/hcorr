import { Component, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';

import { ServicoDeAutenticacao } from './core/autenticacao/servico-de-autenticacao';
import { ServicoDeAvisos } from './core/avisos/servico-de-avisos';
import { ServicoDeVersao } from './core/sistema/servico-de-versao';
import { ServicoDeTema } from './core/tema/servico-de-tema';
import { Login } from './features/login/login';
import { Cabecalho } from './layout/cabecalho/cabecalho';
import { TrocaDeSenha } from './layout/troca-de-senha/troca-de-senha';
import { VersaoIncompativel } from './layout/versao-incompativel/versao-incompativel';
import { UiToast } from './ui/ui-toast/ui-toast';

@Component({
  imports: [Cabecalho, Login, RouterOutlet, TrocaDeSenha, UiToast, VersaoIncompativel],
  selector: 'hcorr-root',
  templateUrl: './app.html',
})
export class App {
  private readonly roteador = inject(Router);

  protected readonly servicoDeAutenticacao = inject(ServicoDeAutenticacao);
  protected readonly servicoDeAvisos = inject(ServicoDeAvisos);
  protected readonly servicoDeVersao = inject(ServicoDeVersao);

  constructor() {
    inject(ServicoDeTema);
    this.servicoDeVersao.carregar();
  }

  protected aoAutenticar(): void {
    void this.roteador.navigate(['/clientes']);
  }

  protected sair(): void {
    this.servicoDeAutenticacao.sair();
  }
}
