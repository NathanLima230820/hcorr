import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';

import { BancoDaSelecao, MeusDados, MeusDadosRequisicao } from '../models/meus-dados';

@Service()
export class ServicoDeMeusDados {
  private readonly httpClient = inject(HttpClient);

  editar(): Observable<MeusDados> {
    return this.httpClient.get<MeusDados>('/portal/meus-dados/editar');
  }

  atualizar(requisicao: MeusDadosRequisicao): Observable<MeusDados> {
    return this.httpClient.put<MeusDados>('/portal/meus-dados', requisicao);
  }

  bancos(): Observable<BancoDaSelecao[]> {
    return this.httpClient.get<BancoDaSelecao[]>('/bancos/selecao');
  }
}
