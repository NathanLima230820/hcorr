import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';

import { ServicoDeAutenticacao } from '../autenticacao/servico-de-autenticacao';

const CAMINHO_DO_LOGIN = '/autenticacao/login';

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
