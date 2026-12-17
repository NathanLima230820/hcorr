import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { ServicoDeVersao } from '../sistema/servico-de-versao';
import { interceptorDeVersao } from './interceptor-de-versao';

describe('interceptorDeVersao', () => {
  let controlador: HttpTestingController;
  let httpClient: HttpClient;
  let servicoDeVersao: ServicoDeVersao;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([interceptorDeVersao])),
        provideHttpClientTesting(),
      ],
    });

    controlador = TestBed.inject(HttpTestingController);
    httpClient = TestBed.inject(HttpClient);
    servicoDeVersao = TestBed.inject(ServicoDeVersao);
  });

  afterEach(() => {
    controlador.verify();
  });

  it('deve registrar a versão que vem no cabeçalho de uma resposta de sucesso', async () => {
    const resposta = firstValueFrom(httpClient.get('/planos'));

    controlador.expectOne('/planos').flush([], { headers: { 'X-Versao-Api': '1.4.2' } });
    await resposta;

    expect(servicoDeVersao.versaoDaApi()).toBe('1.4.2');
  });

  it('deve registrar também em resposta de erro e repassar o erro intacto', async () => {
    const resposta = firstValueFrom(httpClient.get('/planos'));

    controlador
      .expectOne('/planos')
      .flush(
        { mensagem: 'Faça login!' },
        { headers: { 'X-Versao-Api': '9.0.0' }, status: 401, statusText: 'Unauthorized' },
      );

    await expect(resposta).rejects.toMatchObject({ status: 401 });
    expect(servicoDeVersao.versaoDaApi()).toBe('9.0.0');
    expect(servicoDeVersao.incompativel()).toBe(true);
  });

  it('resposta sem o cabeçalho não deve mudar nada', async () => {
    const resposta = firstValueFrom(httpClient.get('config.json'));

    controlador.expectOne('config.json').flush({});
    await resposta;

    expect(servicoDeVersao.versaoDaApi()).toBeNull();
  });
});
