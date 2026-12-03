import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';

import { Status } from '../models/status';

@Service()
export class ServicoDeStatus {
  private readonly httpClient = inject(HttpClient);

  consultar(): Observable<Status> {
    return this.httpClient.get<Status>('/status');
  }
}
