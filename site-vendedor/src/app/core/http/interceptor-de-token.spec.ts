import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { ServicoDeAutenticacao } from '../autenticacao/servico-de-autenticacao';
import { ServicoDeConfiguracao } from '../configuracao/servico-de-configuracao';
import { interceptorDaApi } from './interceptor-da-api';
import { interceptorDeToken } from './interceptor-de-token';

const ENDPOINT = 'http://localhost:8080/api';
const SESSAO = { login: 'admin', nome: 'Administrador', permissoes: [], token: 'jwt-de-teste' };

describe('interceptorDeToken', () => {
  let controlador: HttpTestingController;
  let httpClient: HttpClient;
  let servicoDeAutenticacao: ServicoDeAutenticacao;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([interceptorDeToken, interceptorDaApi])),
        provideHttpClientTesting(),
      ],
    });

    controlador = TestBed.inject(HttpTestingController);
    httpClient = TestBed.inject(HttpClient);
    servicoDeAutenticacao = TestBed.inject(ServicoDeAutenticacao);

    const carregamento = TestBed.inject(ServicoDeConfiguracao).carregar();
    controlador.expectOne('config.json').flush({ endpoint: ENDPOINT });
    await carregamento;
  });

  afterEach(() => {
    controlador.verify();
  });

  async function autenticar(): Promise<void> {
    const entrada = servicoDeAutenticacao.entrar({ login: 'admin', senha: 'admin' });
    controlador.expectOne(`${ENDPOINT}/portal/autenticacao/login`).flush(SESSAO);
    await entrada;
  }

  it('sem sessão não deve mandar cabeçalho de autorização', async () => {
    const resposta = firstValueFrom(httpClient.get('/status'));

    const requisicao = controlador.expectOne(`${ENDPOINT}/status`);
    expect(requisicao.request.headers.has('Authorization')).toBe(false);
    requisicao.flush({});
    await resposta;
  });

  it('com sessão deve mandar o token como Bearer', async () => {
    await autenticar();

    const resposta = firstValueFrom(httpClient.get('/clientes'));

    const requisicao = controlador.expectOne(`${ENDPOINT}/clientes`);
    expect(requisicao.request.headers.get('Authorization')).toBe('Bearer jwt-de-teste');
    requisicao.flush([]);
    await resposta;
  });

  it('não deve mandar token na própria chamada de login', async () => {
    await autenticar();

    const entrada = servicoDeAutenticacao.entrar({ login: 'admin', senha: 'admin' });
    const requisicao = controlador.expectOne(`${ENDPOINT}/portal/autenticacao/login`);
    expect(requisicao.request.headers.has('Authorization')).toBe(false);
    requisicao.flush(SESSAO);
    await entrada;
  });

  it('não deve mandar token em arquivo do próprio frontend', async () => {
    await autenticar();

    const resposta = firstValueFrom(httpClient.get('config.json'));

    const requisicao = controlador.expectOne('config.json');
    expect(requisicao.request.headers.has('Authorization')).toBe(false);
    requisicao.flush({ endpoint: ENDPOINT });
    await resposta;
  });

  it('após sair deve parar de mandar o token', async () => {
    await autenticar();
    servicoDeAutenticacao.sair();

    const resposta = firstValueFrom(httpClient.get('/clientes'));

    const requisicao = controlador.expectOne(`${ENDPOINT}/clientes`);
    expect(requisicao.request.headers.has('Authorization')).toBe(false);
    requisicao.flush([]);
    await resposta;
  });
});
