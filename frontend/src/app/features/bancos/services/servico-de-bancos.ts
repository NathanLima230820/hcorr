import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';

import { Pagina } from '../../../core/http/pagina';
import { Banco, BancoRequisicao, FiltroDeBancos } from '../models/banco';

export const TAMANHO_DA_PAGINA = 100;

@Service()
export class ServicoDeBancos {
  private readonly httpClient = inject(HttpClient);

  listar(filtro: FiltroDeBancos, pagina: number): Observable<Pagina<Banco>> {
    const parametros: Record<string, boolean | number | string> = {
      apenasAtivos: filtro.apenasAtivos,
      page: pagina,
      size: TAMANHO_DA_PAGINA,
    };

    const termo = filtro.termo.trim();
    if (termo) {
      parametros['termo'] = termo;
    }

    return this.httpClient.get<Pagina<Banco>>('/bancos', { params: parametros });
  }

  editar(id: number): Observable<Banco> {
    return this.httpClient.get<Banco>(`/bancos/${id}/editar`);
  }

  criar(requisicao: BancoRequisicao): Observable<Banco> {
    return this.httpClient.post<Banco>('/bancos', requisicao);
  }

  atualizar(id: number, requisicao: BancoRequisicao): Observable<Banco> {
    return this.httpClient.put<Banco>(`/bancos/${id}`, requisicao);
  }

  excluir(id: number): Observable<void> {
    return this.httpClient.delete<void>(`/bancos/${id}`);
  }
}
