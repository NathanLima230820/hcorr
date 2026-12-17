import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';

import { CAMINHO_DO_LOGIN, ServicoDeAutenticacao } from '../autenticacao/servico-de-autenticacao';

export const interceptorDeToken: HttpInterceptorFn = (requisicao, proximo) => {
  if (!requisicao.url.startsWith('/') || requisicao.url.startsWith(CAMINHO_DO_LOGIN)) {
    return proximo(requisicao);
  }

  const token = inject(ServicoDeAutenticacao).tokenAtual();
  if (!token) {
    return proximo(requisicao);
  }

  return proximo(requisicao.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};
