import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { tap } from 'rxjs';

import { ServicoDeVersao } from '../sistema/servico-de-versao';

export const CABECALHO_DA_VERSAO = 'X-Versao-Api';

export const interceptorDeVersao: HttpInterceptorFn = (requisicao, proximo) => {
  const servicoDeVersao = inject(ServicoDeVersao);

  return proximo(requisicao).pipe(
    tap({
      next: (evento) => {
        if (evento instanceof HttpResponse) {
          servicoDeVersao.registrar(evento.headers.get(CABECALHO_DA_VERSAO));
        }
      },
      error: (falha: unknown) => {
        if (falha instanceof HttpErrorResponse) {
          servicoDeVersao.registrar(falha.headers.get(CABECALHO_DA_VERSAO));
        }
      },
    }),
  );
};
