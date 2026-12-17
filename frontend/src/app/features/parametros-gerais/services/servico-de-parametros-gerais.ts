import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';

import { ParametroGeral, ParametroGeralRequisicao } from '../models/parametro-geral';

@Service()
export class ServicoDeParametrosGerais {
  private readonly httpClient = inject(HttpClient);

  editar(): Observable<ParametroGeral> {
    return this.httpClient.get<ParametroGeral>('/parametros-gerais/editar');
  }

  atualizar(requisicao: ParametroGeralRequisicao): Observable<ParametroGeral> {
    return this.httpClient.put<ParametroGeral>('/parametros-gerais', requisicao);
  }
}
