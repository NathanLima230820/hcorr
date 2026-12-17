import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

import { ApiError } from './api-error';

const MENSAGEM_INESPERADA = 'Falha inesperada ao falar com o servidor!';
const MENSAGEM_SEM_RESPOSTA =
  'Não foi possível falar com o servidor. Verifique se a API está no ar!';

export const interceptorDeErro: HttpInterceptorFn = (requisicao, proximo) =>
  proximo(requisicao).pipe(
    catchError((falha: unknown) => throwError(() => new Error(mensagemDe(falha)))),
  );

function mensagemDe(falha: unknown): string {
  if (!(falha instanceof HttpErrorResponse)) {
    return MENSAGEM_INESPERADA;
  }

  if (falha.status === 0) {
    return MENSAGEM_SEM_RESPOSTA;
  }

  const corpo = falha.error as Partial<ApiError> | null;
  return corpo?.mensagem ?? MENSAGEM_INESPERADA;
}
