import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { interceptorDeErro } from '../http/interceptor-de-erro';
import { ServicoDeAutenticacao } from './servico-de-autenticacao';

const SESSAO = { login: 'admin', nome: 'Administrador', permissoes: [], token: 'jwt-de-teste' };

describe('ServicoDeAutenticacao', () => {
  let controlador: HttpTestingController;
  let servico: ServicoDeAutenticacao;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([interceptorDeErro])),
        provideHttpClientTesting(),
      ],
    });

    controlador = TestBed.inject(HttpTestingController);
    servico = TestBed.inject(ServicoDeAutenticacao);
  });

  it('deve começar sem sessão', () => {
    expect(servico.estaAutenticado()).toBe(false);
    expect(servico.sessao()).toBeNull();
    expect(servico.tokenAtual()).toBeNull();
  });

  it('deve guardar a sessão devolvida pelo login', async () => {
    const entrada = servico.entrar({ login: 'admin', senha: 'admin' });

    const requisicao = controlador.expectOne('/autenticacao/login');
    expect(requisicao.request.method).toBe('POST');
    expect(requisicao.request.body).toEqual({ login: 'admin', senha: 'admin' });
    requisicao.flush(SESSAO);
    await entrada;

    expect(servico.estaAutenticado()).toBe(true);
    expect(servico.sessao()?.nome).toBe('Administrador');
    expect(servico.tokenAtual()).toBe('jwt-de-teste');
  });

  it('credencial inválida deve propagar a mensagem do backend e não abrir sessão', async () => {
    const entrada = servico.entrar({ login: 'admin', senha: 'errada' });

    controlador.expectOne('/autenticacao/login').flush(
      {
        caminho: '/api/autenticacao/login',
        campos: [],
        erro: 'Não autenticado',
        instante: '2026-12-03T08:30:00',
        mensagem: 'Usuário ou senha inválidos!',
        status: 401,
      },
      { status: 401, statusText: 'Unauthorized' },
    );

    await expect(entrada).rejects.toThrow('Usuário ou senha inválidos!');
    expect(servico.estaAutenticado()).toBe(false);
  });

  it('sair deve descartar a sessão e o token', async () => {
    const entrada = servico.entrar({ login: 'admin', senha: 'admin' });
    controlador.expectOne('/autenticacao/login').flush(SESSAO);
    await entrada;

    servico.sair();

    expect(servico.estaAutenticado()).toBe(false);
    expect(servico.tokenAtual()).toBeNull();
  });
});
