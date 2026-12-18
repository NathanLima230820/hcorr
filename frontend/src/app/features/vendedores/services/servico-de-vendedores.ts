import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';

import { Pagina } from '../../../core/http/pagina';
import {
  BancoDaSelecao,
  FiltroDeVendedores,
  ItemDaSelecao,
  Vendedor,
  VendedorEdicao,
  VendedorRequisicao,
  VendedorSalvo,
} from '../models/vendedor';

export const TAMANHO_DA_PAGINA = 100;

@Service()
export class ServicoDeVendedores {
  private readonly httpClient = inject(HttpClient);

  listar(filtro: FiltroDeVendedores, pagina: number): Observable<Pagina<Vendedor>> {
    const parametros: Record<string, boolean | number | string> = {
      apenasAtivos: filtro.apenasAtivos,
      page: pagina,
      size: TAMANHO_DA_PAGINA,
    };

    const termo = filtro.termo.trim();
    if (termo) {
      parametros['termo'] = termo;
    }

    return this.httpClient.get<Pagina<Vendedor>>('/vendedores', { params: parametros });
  }

  bancos(): Observable<BancoDaSelecao[]> {
    return this.httpClient.get<BancoDaSelecao[]>('/bancos/selecao');
  }

  operadoras(): Observable<ItemDaSelecao[]> {
    return this.httpClient.get<ItemDaSelecao[]>('/operadoras/selecao');
  }

  planos(operadoraId: number): Observable<ItemDaSelecao[]> {
    return this.httpClient.get<ItemDaSelecao[]>('/planos/selecao', { params: { operadoraId } });
  }

  tabelasComissao(): Observable<ItemDaSelecao[]> {
    return this.httpClient.get<ItemDaSelecao[]>('/tabelas-comissao/selecao');
  }

  editar(id: number): Observable<VendedorEdicao> {
    return this.httpClient.get<VendedorEdicao>(`/vendedores/${id}/editar`);
  }

  criar(requisicao: VendedorRequisicao): Observable<VendedorSalvo> {
    return this.httpClient.post<VendedorSalvo>('/vendedores', requisicao);
  }

  atualizar(id: number, requisicao: VendedorRequisicao): Observable<VendedorSalvo> {
    return this.httpClient.put<VendedorSalvo>(`/vendedores/${id}`, requisicao);
  }

  excluir(id: number): Observable<void> {
    return this.httpClient.delete<void>(`/vendedores/${id}`);
  }
}
