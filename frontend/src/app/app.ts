import { NgComponentOutlet } from '@angular/common';
import { Component, inject } from '@angular/core';

import { CATALOGO_DE_ABAS } from './core/abas/catalogo-de-abas';
import { ServicoDeAbas } from './core/abas/servico-de-abas';
import { ServicoDeAutenticacao } from './core/autenticacao/servico-de-autenticacao';
import { ServicoDeReautenticacao } from './core/autenticacao/servico-de-reautenticacao';
import { Login } from './features/login/login';
import { BarraDeAbas } from './layout/barra-de-abas/barra-de-abas';
import { Cabecalho } from './layout/cabecalho/cabecalho';
import { MenuLateral } from './layout/menu-lateral/menu-lateral';
import { Reautenticacao } from './layout/reautenticacao/reautenticacao';

@Component({
  imports: [BarraDeAbas, Cabecalho, Login, MenuLateral, NgComponentOutlet, Reautenticacao],
  selector: 'hcorr-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly servicoDeAbas = inject(ServicoDeAbas);
  protected readonly servicoDeAutenticacao = inject(ServicoDeAutenticacao);
  protected readonly servicoDeReautenticacao = inject(ServicoDeReautenticacao);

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
