import { NgComponentOutlet } from '@angular/common';
import { Component, inject } from '@angular/core';

import { CATALOGO_DE_ABAS } from './core/abas/catalogo-de-abas';
import { ServicoDeAbas } from './core/abas/servico-de-abas';
import { ServicoDeAvisos } from './core/avisos/servico-de-avisos';
import { ServicoDeAutenticacao } from './core/autenticacao/servico-de-autenticacao';
import { ServicoDeReautenticacao } from './core/autenticacao/servico-de-reautenticacao';
import { ServicoDeVersao } from './core/sistema/servico-de-versao';
import { ServicoDeTema } from './core/tema/servico-de-tema';
import { Login } from './features/login/login';
import { BarraDeAbas } from './layout/barra-de-abas/barra-de-abas';
import { Cabecalho } from './layout/cabecalho/cabecalho';
import { MenuLateral } from './layout/menu-lateral/menu-lateral';
import { Reautenticacao } from './layout/reautenticacao/reautenticacao';
import { TrocaDeSenha } from './layout/troca-de-senha/troca-de-senha';
import { VersaoIncompativel } from './layout/versao-incompativel/versao-incompativel';
import { UiToast } from './ui/ui-toast/ui-toast';

@Component({
  imports: [
    BarraDeAbas,
    Cabecalho,
    Login,
    MenuLateral,
    NgComponentOutlet,
    Reautenticacao,
    TrocaDeSenha,
    UiToast,
    VersaoIncompativel,
  ],
  selector: 'hcorr-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly servicoDeAbas = inject(ServicoDeAbas);
  protected readonly servicoDeAvisos = inject(ServicoDeAvisos);
  protected readonly servicoDeAutenticacao = inject(ServicoDeAutenticacao);
  protected readonly servicoDeReautenticacao = inject(ServicoDeReautenticacao);
  protected readonly servicoDeVersao = inject(ServicoDeVersao);

  constructor() {
    inject(ServicoDeTema);
    this.servicoDeVersao.carregar();
  }

  protected aoAutenticar(): void {
    const abaInicial = CATALOGO_DE_ABAS.find((definicao) => definicao.id === 'inicio');
    if (abaInicial) {
      void this.servicoDeAbas.abrir(abaInicial);
    }
  }

  protected sair(): void {
    if (this.servicoDeReautenticacao.estaSolicitada()) {
      this.servicoDeReautenticacao.desistiu();
    }
    this.servicoDeAutenticacao.sair();
    this.servicoDeAbas.fecharTodas();
  }
}
