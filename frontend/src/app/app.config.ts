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

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(withInterceptors([interceptorDaApi, interceptorDeErro])),
    provideAppInitializer(() => inject(ServicoDeConfiguracao).carregar()),
  ],
};
