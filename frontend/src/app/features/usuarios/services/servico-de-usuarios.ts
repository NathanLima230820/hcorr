import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';

import { Pagina } from '../../../core/http/pagina';
import {
  FiltroDeUsuarios,
  PerfilDaSelecao,
  Usuario,
  UsuarioEdicao,
  UsuarioRequisicao,
  UsuarioSalvo,
} from '../models/usuario';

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

  perfis(): Observable<PerfilDaSelecao[]> {
    return this.httpClient.get<PerfilDaSelecao[]>('/perfis-acesso/selecao');
  }

  editar(id: number): Observable<UsuarioEdicao> {
    return this.httpClient.get<UsuarioEdicao>(`/usuarios/${id}/editar`);
  }

  criar(requisicao: UsuarioRequisicao): Observable<UsuarioSalvo> {
    return this.httpClient.post<UsuarioSalvo>('/usuarios', requisicao);
  }

  atualizar(id: number, requisicao: UsuarioRequisicao): Observable<UsuarioSalvo> {
    return this.httpClient.put<UsuarioSalvo>(`/usuarios/${id}`, requisicao);
  }

  excluir(id: number): Observable<void> {
    return this.httpClient.delete<void>(`/usuarios/${id}`);
  }

  redefinirSenha(id: number): Observable<void> {
    return this.httpClient.post<void>(`/usuarios/${id}/redefinir-senha`, null);
  }
}
