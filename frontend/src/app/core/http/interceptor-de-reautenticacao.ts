import { HttpErrorResponse, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, from, switchMap, throwError } from 'rxjs';

import { ServicoDeAutenticacao } from '../autenticacao/servico-de-autenticacao';
import { ServicoDeReautenticacao } from '../autenticacao/servico-de-reautenticacao';

const CAMINHO_DO_LOGIN = '/autenticacao/login';

export const interceptorDeReautenticacao: HttpInterceptorFn = (requisicao, proximo) => {
  const servicoDeAutenticacao = inject(ServicoDeAutenticacao);
  const servicoDeReautenticacao = inject(ServicoDeReautenticacao);

  return proximo(requisicao).pipe(
    catchError((falha: unknown) => {
      const sessaoExpirou =
        falha instanceof HttpErrorResponse &&
        falha.status === 401 &&
        !requisicao.url.endsWith(CAMINHO_DO_LOGIN) &&
        servicoDeAutenticacao.estaAutenticado();

      if (!sessaoExpirou) {
        return throwError(() => falha);
      }

      return from(servicoDeReautenticacao.solicitar()).pipe(
        catchError(() => throwError(() => falha)),
        switchMap(() => proximo(comTokenAtual(requisicao, servicoDeAutenticacao.tokenAtual()))),
      );
    }),
  );
};

function comTokenAtual(
  requisicao: HttpRequest<unknown>,
  token: string | null,
): HttpRequest<unknown> {
  if (!token) {
    return requisicao;
  }
  return requisicao.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
}
