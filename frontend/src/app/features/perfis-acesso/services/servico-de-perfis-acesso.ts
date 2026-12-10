import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';

import { Pagina } from '../../../core/http/pagina';
import {
  FiltroDePerfisAcesso,
  PerfilAcesso,
  PerfilAcessoEdicao,
  PerfilAcessoRequisicao,
} from '../models/perfil-acesso';

export const TAMANHO_DA_PAGINA = 100;

@Service()
export class ServicoDePerfisAcesso {
  private readonly httpClient = inject(HttpClient);

  listar(filtro: FiltroDePerfisAcesso, pagina: number): Observable<Pagina<PerfilAcesso>> {
    const parametros: Record<string, boolean | number | string> = {
      apenasAtivos: filtro.apenasAtivos,
      page: pagina,
      size: TAMANHO_DA_PAGINA,
    };

    const termo = filtro.termo.trim();
    if (termo) {
      parametros['termo'] = termo;
    }

    return this.httpClient.get<Pagina<PerfilAcesso>>('/perfis-acesso', { params: parametros });
  }

  editar(id: number): Observable<PerfilAcessoEdicao> {
    return this.httpClient.get<PerfilAcessoEdicao>(`/perfis-acesso/${id}/editar`);
  }

  criar(requisicao: PerfilAcessoRequisicao): Observable<PerfilAcesso> {
    return this.httpClient.post<PerfilAcesso>('/perfis-acesso', requisicao);
  }

  atualizar(id: number, requisicao: PerfilAcessoRequisicao): Observable<PerfilAcesso> {
    return this.httpClient.put<PerfilAcesso>(`/perfis-acesso/${id}`, requisicao);
  }

  excluir(id: number): Observable<void> {
    return this.httpClient.delete<void>(`/perfis-acesso/${id}`);
  }
}
