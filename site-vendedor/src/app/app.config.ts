import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';

import { ROTAS } from './app.routes';
import { ServicoDeConfiguracao } from './core/configuracao/servico-de-configuracao';
import { interceptorDaApi } from './core/http/interceptor-da-api';
import { interceptorDeErro } from './core/http/interceptor-de-erro';
import { interceptorDeSessao } from './core/http/interceptor-de-sessao';
import { interceptorDeToken } from './core/http/interceptor-de-token';
import { interceptorDeVersao } from './core/http/interceptor-de-versao';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(
      withInterceptors([
        interceptorDeToken,
        interceptorDaApi,
        interceptorDeErro,
        interceptorDeVersao,
        interceptorDeSessao,
      ]),
    ),
    provideRouter(ROTAS, withComponentInputBinding()),
    provideAppInitializer(() => inject(ServicoDeConfiguracao).carregar()),
  ],
};
