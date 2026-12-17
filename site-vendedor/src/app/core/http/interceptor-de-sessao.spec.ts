import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { ServicoDeAutenticacao } from '../autenticacao/servico-de-autenticacao';
import { interceptorDeSessao } from './interceptor-de-sessao';

const SESSAO = { login: 'nlima', nome: 'Nathan Lima', token: 'jwt', trocarSenha: false };

describe('interceptorDeSessao', () => {
  let controlador: HttpTestingController;
  let httpClient: HttpClient;
  let servicoDeAutenticacao: ServicoDeAutenticacao;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([interceptorDeSessao])),
        provideHttpClientTesting(),
      ],
    });

    controlador = TestBed.inject(HttpTestingController);
    httpClient = TestBed.inject(HttpClient);
    servicoDeAutenticacao = TestBed.inject(ServicoDeAutenticacao);

    const entrada = servicoDeAutenticacao.entrar({ login: 'nlima', senha: 'minha123' });
    controlador.expectOne('/portal/autenticacao/login').flush(SESSAO);
    await entrada;
  });

  it('401 numa chamada comum deve encerrar a sessão', async () => {
    const resposta = firstValueFrom(httpClient.get('/portal/clientes')).catch(() => null);
    controlador
      .expectOne('/portal/clientes')
      .flush({ mensagem: 'Sessão expirada!' }, { status: 401, statusText: 'Unauthorized' });
    await resposta;

    expect(servicoDeAutenticacao.estaAutenticado()).toBe(false);
  });

  it('401 no próprio login não deve mexer na sessão atual', async () => {
    const entrada = servicoDeAutenticacao
      .entrar({ login: 'nlima', senha: 'errada' })
      .catch(() => null);
    controlador
      .expectOne('/portal/autenticacao/login')
      .flush(
        { mensagem: 'Usuário ou senha inválidos!' },
        { status: 401, statusText: 'Unauthorized' },
      );
    await entrada;

    expect(servicoDeAutenticacao.estaAutenticado()).toBe(true);
  });

  it('403 não deve encerrar a sessão', async () => {
    const resposta = firstValueFrom(httpClient.get('/portal/clientes')).catch(() => null);
    controlador
      .expectOne('/portal/clientes')
      .flush(
        { mensagem: 'Troque a senha para continuar!' },
        { status: 403, statusText: 'Forbidden' },
      );
    await resposta;

    expect(servicoDeAutenticacao.estaAutenticado()).toBe(true);
  });
});
