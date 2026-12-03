import { NgComponentOutlet } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';

import { CATALOGO_DE_ABAS } from './core/abas/catalogo-de-abas';
import { ServicoDeAbas } from './core/abas/servico-de-abas';
import { BarraDeAbas } from './layout/barra-de-abas/barra-de-abas';
import { MenuLateral } from './layout/menu-lateral/menu-lateral';

@Component({
  imports: [BarraDeAbas, MenuLateral, NgComponentOutlet],
  selector: 'hcorr-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App implements OnInit {
  protected readonly servicoDeAbas = inject(ServicoDeAbas);

  ngOnInit(): void {
    const abaInicial = CATALOGO_DE_ABAS.find((definicao) => definicao.id === 'inicio');
    if (abaInicial) {
      void this.servicoDeAbas.abrir(abaInicial);
    }
  }
}
