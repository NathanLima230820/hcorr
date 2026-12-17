import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';

import { CAMINHO_DO_LOGIN, ServicoDeAutenticacao } from '../autenticacao/servico-de-autenticacao';

export const interceptorDeSessao: HttpInterceptorFn = (requisicao, proximo) => {
  const servicoDeAutenticacao = inject(ServicoDeAutenticacao);

  return proximo(requisicao).pipe(
    catchError((falha: unknown) => {
      const expirou =
        falha instanceof HttpErrorResponse &&
        falha.status === 401 &&
        !requisicao.url.includes(CAMINHO_DO_LOGIN);
      if (expirou) {
        servicoDeAutenticacao.sair();
      }
      return throwError(() => falha);
    }),
  );
};
