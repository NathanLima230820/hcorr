import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';

import { Pagina } from '../../../core/http/pagina';
import {
  FiltroDePlanos,
  OperadoraDaSelecao,
  Plano,
  PlanoEdicao,
  PlanoRequisicao,
  PlanoSalvo,
} from '../models/plano';

export const TAMANHO_DA_PAGINA = 100;

@Service()
export class ServicoDePlanos {
  private readonly httpClient = inject(HttpClient);

  listar(filtro: FiltroDePlanos, pagina: number): Observable<Pagina<Plano>> {
    const parametros: Record<string, boolean | number | string> = {
      apenasAtivos: filtro.apenasAtivos,
      page: pagina,
      size: TAMANHO_DA_PAGINA,
    };

    const termo = filtro.termo.trim();
    if (termo) {
      parametros['termo'] = termo;
    }

    return this.httpClient.get<Pagina<Plano>>('/planos', { params: parametros });
  }

  operadoras(): Observable<OperadoraDaSelecao[]> {
    return this.httpClient.get<OperadoraDaSelecao[]>('/operadoras/selecao');
  }

  editar(id: number): Observable<PlanoEdicao> {
    return this.httpClient.get<PlanoEdicao>(`/planos/${id}/editar`);
  }

  criar(requisicao: PlanoRequisicao): Observable<PlanoSalvo> {
    return this.httpClient.post<PlanoSalvo>('/planos', requisicao);
  }

  atualizar(id: number, requisicao: PlanoRequisicao): Observable<PlanoSalvo> {
    return this.httpClient.put<PlanoSalvo>(`/planos/${id}`, requisicao);
  }

  excluir(id: number): Observable<void> {
    return this.httpClient.delete<void>(`/planos/${id}`);
  }
}
