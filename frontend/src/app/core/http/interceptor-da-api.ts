import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';

import { ServicoDeConfiguracao } from '../configuracao/servico-de-configuracao';

export const interceptorDaApi: HttpInterceptorFn = (requisicao, proximo) => {
  if (!requisicao.url.startsWith('/')) {
    return proximo(requisicao);
  }

  const endpoint = inject(ServicoDeConfiguracao).endpoint;
  return proximo(requisicao.clone({ url: `${endpoint}${requisicao.url}` }));
};
