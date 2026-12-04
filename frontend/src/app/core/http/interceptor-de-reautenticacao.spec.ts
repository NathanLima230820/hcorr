import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { ServicoDeAutenticacao } from '../autenticacao/servico-de-autenticacao';
import { ServicoDeReautenticacao } from '../autenticacao/servico-de-reautenticacao';
import { interceptorDeReautenticacao } from './interceptor-de-reautenticacao';

const SESSAO = { login: 'admin', nome: 'Administrador', token: 'token-antigo' };
const SESSAO_NOVA = { login: 'admin', nome: 'Administrador', token: 'token-novo' };

const CORPO_401 = {
  caminho: '/api/clientes',
  campos: [],
  erro: 'Não autenticado',
  instante: '2026-12-03T08:30:00',
  mensagem: 'Faça login para acessar este recurso!',
  status: 401,
};

async function proximaTarefa(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve));
}

describe('interceptorDeReautenticacao', () => {
  let controlador: HttpTestingController;
  let httpClient: HttpClient;
  let servicoDeAutenticacao: ServicoDeAutenticacao;
  let servicoDeReautenticacao: ServicoDeReautenticacao;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([interceptorDeReautenticacao])),
        provideHttpClientTesting(),
      ],
    });

    controlador = TestBed.inject(HttpTestingController);
    httpClient = TestBed.inject(HttpClient);
    servicoDeAutenticacao = TestBed.inject(ServicoDeAutenticacao);
    servicoDeReautenticacao = TestBed.inject(ServicoDeReautenticacao);
  });

  afterEach(() => {
    servicoDeAutenticacao.sair();
  });

  async function autenticar(): Promise<void> {
    const entrada = servicoDeAutenticacao.entrar({ login: 'admin', senha: 'admin' });
    controlador.expectOne('/autenticacao/login').flush(SESSAO);
    await entrada;
  }

  it('sem sessão o 401 deve passar direto, sem pedir reautenticação', async () => {
    const resposta = firstValueFrom(httpClient.get('/clientes'));

    controlador
      .expectOne('/clientes')
      .flush(CORPO_401, { status: 401, statusText: 'Unauthorized' });

    await expect(resposta).rejects.toBeDefined();
    expect(servicoDeReautenticacao.estaSolicitada()).toBe(false);
  });

  it('401 no próprio login não deve pedir reautenticação', async () => {
    await autenticar();

    const entrada = servicoDeAutenticacao.entrar({ login: 'admin', senha: 'errada' });
    controlador
      .expectOne('/autenticacao/login')
      .flush(CORPO_401, { status: 401, statusText: 'Unauthorized' });

    await expect(entrada).rejects.toBeDefined();
    expect(servicoDeReautenticacao.estaSolicitada()).toBe(false);
  });

  it('com sessão o 401 deve pedir reautenticação e repetir a chamada com o token novo', async () => {
    await autenticar();

    const resposta = firstValueFrom(httpClient.get<{ ok: boolean }>('/clientes'));

    const primeira = controlador.expectOne('/clientes');
    expect(primeira.request.headers.has('Authorization')).toBe(false);
    primeira.flush(CORPO_401, { status: 401, statusText: 'Unauthorized' });
    await proximaTarefa();

    expect(servicoDeReautenticacao.estaSolicitada()).toBe(true);

    const novaEntrada = servicoDeAutenticacao.entrar({ login: 'admin', senha: 'admin' });
    controlador.expectOne('/autenticacao/login').flush(SESSAO_NOVA);
    await novaEntrada;
    servicoDeReautenticacao.reautenticou();
    await proximaTarefa();

    const repetida = controlador.expectOne('/clientes');
    expect(repetida.request.headers.get('Authorization')).toBe('Bearer token-novo');
    repetida.flush({ ok: true });

    expect(await resposta).toEqual({ ok: true });
    expect(servicoDeReautenticacao.estaSolicitada()).toBe(false);
  });

  it('desistir da reautenticação deve propagar o 401 original', async () => {
    await autenticar();

    const resposta = firstValueFrom(httpClient.get('/clientes'));

    controlador
      .expectOne('/clientes')
      .flush(CORPO_401, { status: 401, statusText: 'Unauthorized' });
    await proximaTarefa();

    servicoDeReautenticacao.desistiu();

    await expect(resposta).rejects.toMatchObject({ status: 401 });
  });

  it('dois 401 simultâneos devem abrir uma única solicitação', async () => {
    await autenticar();

    const primeira = firstValueFrom(httpClient.get('/clientes'));
    const segunda = firstValueFrom(httpClient.get('/apolices'));

    controlador
      .expectOne('/clientes')
      .flush(CORPO_401, { status: 401, statusText: 'Unauthorized' });
    controlador
      .expectOne('/apolices')
      .flush(CORPO_401, { status: 401, statusText: 'Unauthorized' });
    await proximaTarefa();

    expect(servicoDeReautenticacao.estaSolicitada()).toBe(true);

    const novaEntrada = servicoDeAutenticacao.entrar({ login: 'admin', senha: 'admin' });
    controlador.expectOne('/autenticacao/login').flush(SESSAO_NOVA);
    await novaEntrada;
    servicoDeReautenticacao.reautenticou();
    await proximaTarefa();

    controlador.expectOne('/clientes').flush({ ok: true });
    controlador.expectOne('/apolices').flush({ ok: true });

    await expect(primeira).resolves.toBeDefined();
    await expect(segunda).resolves.toBeDefined();
  });
});
