import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';

import { Pagina } from '../../../core/http/pagina';
import {
  Cliente,
  ClienteEdicao,
  ClienteRequisicao,
  ClienteSalvo,
  Endereco,
  FiltroDeClientes,
} from '../models/cliente';

export const TAMANHO_DA_PAGINA = 100;

@Service()
export class ServicoDeClientes {
  private readonly httpClient = inject(HttpClient);

  listar(filtro: FiltroDeClientes, pagina: number): Observable<Pagina<Cliente>> {
    const parametros: Record<string, boolean | number | string> = {
      apenasAtivos: filtro.apenasAtivos,
      page: pagina,
      size: TAMANHO_DA_PAGINA,
    };

    const termo = filtro.termo.trim();
    if (termo) {
      parametros['termo'] = termo;
    }

    return this.httpClient.get<Pagina<Cliente>>('/clientes', { params: parametros });
  }

  editar(id: number): Observable<ClienteEdicao> {
    return this.httpClient.get<ClienteEdicao>(`/clientes/${id}/editar`);
  }

  criar(requisicao: ClienteRequisicao): Observable<ClienteSalvo> {
    return this.httpClient.post<ClienteSalvo>('/clientes', requisicao);
  }

  atualizar(id: number, requisicao: ClienteRequisicao): Observable<ClienteSalvo> {
    return this.httpClient.put<ClienteSalvo>(`/clientes/${id}`, requisicao);
  }

  excluir(id: number): Observable<void> {
    return this.httpClient.delete<void>(`/clientes/${id}`);
  }

  buscarCep(cep: string): Observable<Endereco> {
    return this.httpClient.get<Endereco>(`/enderecos/cep/${cep}`);
  }
}
