import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { ServicoDeConfiguracao } from '../configuracao/servico-de-configuracao';
import { interceptorDaApi } from './interceptor-da-api';
import { interceptorDeErro } from './interceptor-de-erro';

const ENDPOINT = 'http://localhost:8080/api';

describe('interceptores HTTP', () => {
  let controlador: HttpTestingController;
  let httpClient: HttpClient;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([interceptorDaApi, interceptorDeErro])),
        provideHttpClientTesting(),
      ],
    });

    controlador = TestBed.inject(HttpTestingController);
    httpClient = TestBed.inject(HttpClient);

    const carregamento = TestBed.inject(ServicoDeConfiguracao).carregar();
    controlador.expectOne('config.json').flush({ endpoint: ENDPOINT });
    await carregamento;
  });

  afterEach(() => {
    controlador.verify();
  });

  it('deve prefixar o caminho da API com o endpoint da configuração', async () => {
    const resposta = firstValueFrom(httpClient.get('/status'));

    controlador.expectOne(`${ENDPOINT}/status`).flush({ aplicacao: 'hcorr' });

    expect(await resposta).toEqual({ aplicacao: 'hcorr' });
  });

  it('não deve prefixar arquivo servido pelo próprio frontend', async () => {
    const resposta = firstValueFrom(httpClient.get('config.json'));

    controlador.expectOne('config.json').flush({ endpoint: ENDPOINT });

    expect(await resposta).toEqual({ endpoint: ENDPOINT });
  });

  it('deve propagar a mensagem de erro que o backend mandou', async () => {
    const resposta = firstValueFrom(httpClient.get('/clientes/9'));

    controlador.expectOne(`${ENDPOINT}/clientes/9`).flush(
      {
        caminho: '/api/clientes/9',
        campos: [],
        erro: 'Recurso não encontrado',
        instante: '2026-12-03T08:30:00',
        mensagem: 'Cliente não encontrado!',
        status: 404,
      },
      { status: 404, statusText: 'Not Found' },
    );

    await expect(resposta).rejects.toThrow('Cliente não encontrado!');
  });

  it('sem resposta do servidor deve avisar em pt-br', async () => {
    const resposta = firstValueFrom(httpClient.get('/status'));

    controlador.expectOne(`${ENDPOINT}/status`).error(new ProgressEvent('error'));

    await expect(resposta).rejects.toThrow(
      'Não foi possível falar com o servidor. Verifique se a API está no ar!',
    );
  });
});
