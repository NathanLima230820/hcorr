import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';

import { Pagina } from '../../../core/http/pagina';
import {
  FiltroDeTabelasComissao,
  TabelaComissao,
  TabelaComissaoEdicao,
  TabelaComissaoRequisicao,
  TabelaComissaoSalva,
} from '../models/tabela-comissao';

export const TAMANHO_DA_PAGINA = 100;

@Service()
export class ServicoDeTabelasComissao {
  private readonly httpClient = inject(HttpClient);

  listar(filtro: FiltroDeTabelasComissao, pagina: number): Observable<Pagina<TabelaComissao>> {
    const parametros: Record<string, boolean | number | string> = {
      apenasAtivos: filtro.apenasAtivos,
      page: pagina,
      size: TAMANHO_DA_PAGINA,
    };

    const termo = filtro.termo.trim();
    if (termo) {
      parametros['termo'] = termo;
    }

    return this.httpClient.get<Pagina<TabelaComissao>>('/tabelas-comissao', { params: parametros });
  }

  editar(id: number): Observable<TabelaComissaoEdicao> {
    return this.httpClient.get<TabelaComissaoEdicao>(`/tabelas-comissao/${id}/editar`);
  }

  criar(requisicao: TabelaComissaoRequisicao): Observable<TabelaComissaoSalva> {
    return this.httpClient.post<TabelaComissaoSalva>('/tabelas-comissao', requisicao);
  }

  atualizar(id: number, requisicao: TabelaComissaoRequisicao): Observable<TabelaComissaoSalva> {
    return this.httpClient.put<TabelaComissaoSalva>(`/tabelas-comissao/${id}`, requisicao);
  }

  excluir(id: number): Observable<void> {
    return this.httpClient.delete<void>(`/tabelas-comissao/${id}`);
  }
}
