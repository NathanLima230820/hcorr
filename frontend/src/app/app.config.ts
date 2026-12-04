import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';

import { ServicoDeConfiguracao } from './core/configuracao/servico-de-configuracao';
import { interceptorDaApi } from './core/http/interceptor-da-api';
import { interceptorDeErro } from './core/http/interceptor-de-erro';
import { interceptorDeReautenticacao } from './core/http/interceptor-de-reautenticacao';
import { interceptorDeToken } from './core/http/interceptor-de-token';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(
      withInterceptors([
        interceptorDeToken,
        interceptorDaApi,
        interceptorDeErro,
        interceptorDeReautenticacao,
      ]),
    ),
    provideAppInitializer(() => inject(ServicoDeConfiguracao).carregar()),
  ],
};
