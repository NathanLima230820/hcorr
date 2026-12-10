import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';

import { Pagina } from '../../../core/http/pagina';
import { FiltroDeOperadoras, Operadora, OperadoraRequisicao } from '../models/operadora';

export const TAMANHO_DA_PAGINA = 100;

@Service()
export class ServicoDeOperadoras {
  private readonly httpClient = inject(HttpClient);

  listar(filtro: FiltroDeOperadoras, pagina: number): Observable<Pagina<Operadora>> {
    const parametros: Record<string, boolean | number | string> = {
      apenasAtivos: filtro.apenasAtivos,
      page: pagina,
      size: TAMANHO_DA_PAGINA,
    };

    const termo = filtro.termo.trim();
    if (termo) {
      parametros['termo'] = termo;
    }

    return this.httpClient.get<Pagina<Operadora>>('/operadoras', { params: parametros });
  }

  editar(id: number): Observable<Operadora> {
    return this.httpClient.get<Operadora>(`/operadoras/${id}/editar`);
  }

  criar(requisicao: OperadoraRequisicao): Observable<Operadora> {
    return this.httpClient.post<Operadora>('/operadoras', requisicao);
  }

  atualizar(id: number, requisicao: OperadoraRequisicao): Observable<Operadora> {
    return this.httpClient.put<Operadora>(`/operadoras/${id}`, requisicao);
  }

  excluir(id: number): Observable<void> {
    return this.httpClient.delete<void>(`/operadoras/${id}`);
  }
}
