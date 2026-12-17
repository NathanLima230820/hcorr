import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';

import { Pagina } from '../../../core/http/pagina';
import {
  FiltroDeTabelasPreco,
  OperadoraDaSelecao,
  PlanoDaTabela,
  TabelaPreco,
  TabelaPrecoEdicao,
  TabelaPrecoRequisicao,
  TabelaPrecoSalva,
} from '../models/tabela-preco';

export const TAMANHO_DA_PAGINA = 100;

@Service()
export class ServicoDeTabelasPreco {
  private readonly httpClient = inject(HttpClient);

  listar(filtro: FiltroDeTabelasPreco, pagina: number): Observable<Pagina<TabelaPreco>> {
    const parametros: Record<string, boolean | number | string> = {
      apenasAtivos: filtro.apenasAtivos,
      page: pagina,
      size: TAMANHO_DA_PAGINA,
    };

    const termo = filtro.termo.trim();
    if (termo) {
      parametros['termo'] = termo;
    }

    return this.httpClient.get<Pagina<TabelaPreco>>('/tabelas-preco', { params: parametros });
  }

  operadoras(): Observable<OperadoraDaSelecao[]> {
    return this.httpClient.get<OperadoraDaSelecao[]>('/operadoras/selecao');
  }

  planos(operadoraId: number): Observable<PlanoDaTabela[]> {
    return this.httpClient.get<PlanoDaTabela[]>('/tabelas-preco/planos', {
      params: { operadoraId },
    });
  }

  editar(id: number): Observable<TabelaPrecoEdicao> {
    return this.httpClient.get<TabelaPrecoEdicao>(`/tabelas-preco/${id}/editar`);
  }

  criar(requisicao: TabelaPrecoRequisicao): Observable<TabelaPrecoSalva> {
    return this.httpClient.post<TabelaPrecoSalva>('/tabelas-preco', requisicao);
  }

  atualizar(id: number, requisicao: TabelaPrecoRequisicao): Observable<TabelaPrecoSalva> {
    return this.httpClient.put<TabelaPrecoSalva>(`/tabelas-preco/${id}`, requisicao);
  }

  excluir(id: number): Observable<void> {
    return this.httpClient.delete<void>(`/tabelas-preco/${id}`);
  }
}
