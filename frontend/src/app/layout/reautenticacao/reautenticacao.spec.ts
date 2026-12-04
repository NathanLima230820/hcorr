import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServicoDeAutenticacao } from '../../core/autenticacao/servico-de-autenticacao';
import { ServicoDeReautenticacao } from '../../core/autenticacao/servico-de-reautenticacao';
import { interceptorDeErro } from '../../core/http/interceptor-de-erro';
import { Reautenticacao } from './reautenticacao';

const SESSAO = { login: 'admin', nome: 'Administrador', token: 'token-antigo' };

const CORPO_401 = {
  caminho: '/api/autenticacao/login',
  campos: [],
  erro: 'Não autenticado',
  instante: '2026-12-03T08:30:00',
  mensagem: 'Usuário ou senha inválidos!',
  status: 401,
};

async function aguardar(
  fixture: ComponentFixture<Reautenticacao>,
  condicao: () => boolean,
): Promise<void> {
  for (let tentativa = 0; tentativa < 50; tentativa += 1) {
    await fixture.whenStable();
    if (condicao()) {
      return;
    }
    await new Promise((resolve) => setTimeout(resolve));
  }
  throw new Error('A condição esperada pelo teste não aconteceu a tempo!');
}

describe('Reautenticacao', () => {
  let controlador: HttpTestingController;
  let servicoDeAutenticacao: ServicoDeAutenticacao;
  let servicoDeReautenticacao: ServicoDeReautenticacao;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Reautenticacao],
      providers: [
        provideHttpClient(withInterceptors([interceptorDeErro])),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    controlador = TestBed.inject(HttpTestingController);
    servicoDeAutenticacao = TestBed.inject(ServicoDeAutenticacao);
    servicoDeReautenticacao = TestBed.inject(ServicoDeReautenticacao);

    const entrada = servicoDeAutenticacao.entrar({ login: 'admin', senha: 'admin' });
    controlador.expectOne('/autenticacao/login').flush(SESSAO);
    await entrada;
  });

  afterEach(() => {
    servicoDeAutenticacao.sair();
  });

  function enviarSenha(elemento: HTMLElement, senha: string): void {
    const campo = elemento.querySelector('#senha-reautenticacao') as HTMLInputElement;
    campo.value = senha;
    campo.dispatchEvent(new Event('input'));
  }

  it('deve explicar que nada foi perdido e mostrar o login da sessão', async () => {
    const fixture = TestBed.createComponent(Reautenticacao);
    await fixture.whenStable();

    const texto = (fixture.nativeElement as HTMLElement).textContent;
    expect(texto).toContain('Sessão expirada');
    expect(texto).toContain('Nada do que você estava fazendo foi perdido');
    expect(texto).toContain('admin');
  });

  it('não deve pedir o usuário de novo, apenas a senha', async () => {
    const fixture = TestBed.createComponent(Reautenticacao);
    await fixture.whenStable();

    const elemento = fixture.nativeElement as HTMLElement;
    expect(elemento.querySelector('#senha-reautenticacao')).toBeTruthy();
    expect(elemento.querySelector('label[for="senha-reautenticacao"]')).toBeTruthy();
    expect(elemento.querySelector('input[type="text"]')).toBeNull();
  });

  it('senha correta deve concluir a reautenticação', async () => {
    const pendencia = servicoDeReautenticacao.solicitar();
    let resolvida = false;
    void pendencia.then(() => (resolvida = true));

    const fixture = TestBed.createComponent(Reautenticacao);
    await fixture.whenStable();

    const elemento = fixture.nativeElement as HTMLElement;
    enviarSenha(elemento, 'admin');
    await fixture.whenStable();

    (elemento.querySelector('form') as HTMLFormElement).dispatchEvent(
      new Event('submit', { cancelable: true }),
    );
    await fixture.whenStable();

    controlador
      .expectOne('/autenticacao/login')
      .flush({ login: 'admin', nome: 'Administrador', token: 'token-novo' });
    await aguardar(fixture, () => resolvida);

    expect(servicoDeAutenticacao.tokenAtual()).toBe('token-novo');
    expect(servicoDeReautenticacao.estaSolicitada()).toBe(false);
  });

  it('senha errada deve exibir a mensagem do backend e manter a solicitação aberta', async () => {
    void servicoDeReautenticacao.solicitar();

    const fixture = TestBed.createComponent(Reautenticacao);
    await fixture.whenStable();

    const elemento = fixture.nativeElement as HTMLElement;
    enviarSenha(elemento, 'errada');
    await fixture.whenStable();

    (elemento.querySelector('form') as HTMLFormElement).dispatchEvent(
      new Event('submit', { cancelable: true }),
    );
    await fixture.whenStable();

    controlador
      .expectOne('/autenticacao/login')
      .flush(CORPO_401, { status: 401, statusText: 'Unauthorized' });
    await aguardar(fixture, () => elemento.querySelector('[role="alert"]') !== null);

    expect(elemento.querySelector('[role="alert"]')?.textContent).toContain(
      'Usuário ou senha inválidos!',
    );
    expect(servicoDeReautenticacao.estaSolicitada()).toBe(true);
    expect(servicoDeAutenticacao.tokenAtual()).toBe('token-antigo');
  });

  it('enviar sem senha deve criticar o campo e não chamar a API', async () => {
    const fixture = TestBed.createComponent(Reautenticacao);
    await fixture.whenStable();

    const elemento = fixture.nativeElement as HTMLElement;
    (elemento.querySelector('form') as HTMLFormElement).dispatchEvent(
      new Event('submit', { cancelable: true }),
    );
    await fixture.whenStable();

    expect(elemento.querySelector('#erro-senha-reautenticacao')?.textContent).toContain(
      'Informe a senha!',
    );
    controlador.expectNone('/autenticacao/login');
  });
});
