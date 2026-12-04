import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';

import { Pagina } from '../../../core/http/pagina';
import { FiltroDeUsuarios, Usuario, UsuarioRequisicao } from '../models/usuario';

export const TAMANHO_DA_PAGINA = 100;

@Service()
export class ServicoDeUsuarios {
  private readonly httpClient = inject(HttpClient);

  listar(filtro: FiltroDeUsuarios, pagina: number): Observable<Pagina<Usuario>> {
    const parametros: Record<string, boolean | number | string> = {
      apenasAtivos: filtro.apenasAtivos,
      page: pagina,
      size: TAMANHO_DA_PAGINA,
    };

    const termo = filtro.termo.trim();
    if (termo) {
      parametros['termo'] = termo;
    }

    return this.httpClient.get<Pagina<Usuario>>('/usuarios', { params: parametros });
  }

  editar(id: number): Observable<Usuario> {
    return this.httpClient.get<Usuario>(`/usuarios/${id}/editar`);
  }

  criar(requisicao: UsuarioRequisicao): Observable<Usuario> {
    return this.httpClient.post<Usuario>('/usuarios', requisicao);
  }

  atualizar(id: number, requisicao: UsuarioRequisicao): Observable<Usuario> {
    return this.httpClient.put<Usuario>(`/usuarios/${id}`, requisicao);
  }

  excluir(id: number): Observable<void> {
    return this.httpClient.delete<void>(`/usuarios/${id}`);
  }
}
