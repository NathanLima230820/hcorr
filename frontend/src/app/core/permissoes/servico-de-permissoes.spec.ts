import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { ServicoDeAutenticacao } from '../autenticacao/servico-de-autenticacao';
import { ServicoDePermissoes } from './servico-de-permissoes';

describe('ServicoDePermissoes', () => {
  let controlador: HttpTestingController;
  let servicoDeAutenticacao: ServicoDeAutenticacao;
  let servico: ServicoDePermissoes;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    controlador = TestBed.inject(HttpTestingController);
    servicoDeAutenticacao = TestBed.inject(ServicoDeAutenticacao);
    servico = TestBed.inject(ServicoDePermissoes);
  });

  async function entrarCom(permissoes: string[]): Promise<void> {
    const entrada = servicoDeAutenticacao.entrar({ login: 'ana', senha: 'segredo' });
    controlador
      .expectOne('/autenticacao/login')
      .flush({ login: 'ana', nome: 'Ana', permissoes, token: 'jwt-de-teste' });
    await entrada;
  }

  it('sem sessão não deve permitir nada', () => {
    expect(servico.pode('PLANOS', 'ACESSO')).toBe(false);
  });

  it('deve responder pelas permissões devolvidas no login', async () => {
    await entrarCom(['PLANOS:ACESSO', 'PLANOS:LEITURA']);

    expect(servico.pode('PLANOS', 'ACESSO')).toBe(true);
    expect(servico.pode('PLANOS', 'LEITURA')).toBe(true);
    expect(servico.pode('PLANOS', 'EXCLUSAO')).toBe(false);
    expect(servico.pode('USUARIOS', 'ACESSO')).toBe(false);
  });

  it('novo login deve trocar as permissões e sair deve zerar', async () => {
    await entrarCom(['PLANOS:ACESSO']);
    await entrarCom(['USUARIOS:ACESSO']);

    expect(servico.pode('PLANOS', 'ACESSO')).toBe(false);
    expect(servico.pode('USUARIOS', 'ACESSO')).toBe(true);

    servicoDeAutenticacao.sair();

    expect(servico.pode('USUARIOS', 'ACESSO')).toBe(false);
  });
});
