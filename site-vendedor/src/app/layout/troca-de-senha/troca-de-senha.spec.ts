import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServicoDeAutenticacao } from '../../core/autenticacao/servico-de-autenticacao';
import { ServicoDeAvisos } from '../../core/avisos/servico-de-avisos';
import { interceptorDeErro } from '../../core/http/interceptor-de-erro';
import { TrocaDeSenha } from './troca-de-senha';

const SESSAO = {
  login: 'nlima',
  nome: 'Nathan Lima',
  perfilAcessoNome: 'Atendente',
  permissoes: [],
  token: 'jwt-de-teste',
  trocarSenha: true,
};

const CORPO_400 = {
  caminho: '/api/autenticacao/trocar-senha',
  campos: [],
  erro: 'Regra de negócio',
  instante: '2026-12-17T08:30:00',
  mensagem: 'A senha atual não confere!',
  status: 400,
};

async function aguardar(
  fixture: ComponentFixture<TrocaDeSenha>,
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

describe('TrocaDeSenha', () => {
  let controlador: HttpTestingController;
  let servicoDeAutenticacao: ServicoDeAutenticacao;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TrocaDeSenha],
      providers: [
        provideHttpClient(withInterceptors([interceptorDeErro])),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    controlador = TestBed.inject(HttpTestingController);
    servicoDeAutenticacao = TestBed.inject(ServicoDeAutenticacao);

    const entrada = servicoDeAutenticacao.entrar({ login: 'nlima', senha: 'padrao123' });
    controlador.expectOne('/portal/autenticacao/login').flush(SESSAO);
    await entrada;
  });

  afterEach(() => {
    servicoDeAutenticacao.sair();
  });

  async function montar(): Promise<ComponentFixture<TrocaDeSenha>> {
    const fixture = TestBed.createComponent(TrocaDeSenha);
    await fixture.whenStable();
    return fixture;
  }

  function elementoDe(fixture: ComponentFixture<TrocaDeSenha>): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  async function digitar(
    fixture: ComponentFixture<TrocaDeSenha>,
    id: string,
    valor: string,
  ): Promise<void> {
    const campo = elementoDe(fixture).querySelector(`#${id}`) as HTMLInputElement;
    campo.value = valor;
    campo.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  async function gravar(fixture: ComponentFixture<TrocaDeSenha>): Promise<void> {
    (elementoDe(fixture).querySelector('form') as HTMLFormElement).dispatchEvent(
      new Event('submit', { cancelable: true }),
    );
    await fixture.whenStable();
  }

  function alerta(fixture: ComponentFixture<TrocaDeSenha>): string {
    return elementoDe(fixture).querySelector('[role="alert"]')?.textContent ?? '';
  }

  it('a sessão do login deve marcar a troca como pendente', () => {
    expect(servicoDeAutenticacao.trocaDeSenhaPendente()).toBe(true);
  });

  it('deve ter só o botão Gravar, sem fechar nem cancelar', async () => {
    const fixture = await montar();

    const botoes = [...elementoDe(fixture).querySelectorAll('button')].map((botao) =>
      botao.textContent?.trim(),
    );
    expect(botoes).toEqual(['Gravar']);
    expect(elementoDe(fixture).querySelector('[aria-label="Fechar"]')).toBeNull();
  });

  it('Esc não deve fechar o modal', async () => {
    const fixture = await montar();

    elementoDe(fixture)
      .querySelector('hcorr-ui-modal')
      ?.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key: 'Escape' }));
    await fixture.whenStable();

    expect(elementoDe(fixture).querySelector('[role="dialog"]')).not.toBeNull();
    expect(servicoDeAutenticacao.trocaDeSenhaPendente()).toBe(true);
  });

  it('deve criticar campos vazios, senha curta, igual à atual e confirmação diferente', async () => {
    const fixture = await montar();

    await gravar(fixture);
    expect(alerta(fixture)).toContain('Informe a senha atual!');

    await digitar(fixture, 'senha-atual', 'padrao123');
    await gravar(fixture);
    expect(alerta(fixture)).toContain('Informe a nova senha!');

    await digitar(fixture, 'nova-senha', '123');
    await gravar(fixture);
    expect(alerta(fixture)).toContain('A nova senha deve ter de 6 a 60 caracteres!');

    await digitar(fixture, 'nova-senha', 'padrao123');
    await gravar(fixture);
    expect(alerta(fixture)).toContain('A nova senha deve ser diferente da atual!');

    await digitar(fixture, 'nova-senha', 'minha123');
    await digitar(fixture, 'confirmacao-senha', 'outra123');
    await gravar(fixture);
    expect(alerta(fixture)).toContain('A confirmação não confere com a nova senha!');

    controlador.expectNone('/autenticacao/trocar-senha');
  });

  it('gravar deve mandar a troca, tirar a pendência e avisar', async () => {
    const fixture = await montar();
    await digitar(fixture, 'senha-atual', 'padrao123');
    await digitar(fixture, 'nova-senha', 'minha123');
    await digitar(fixture, 'confirmacao-senha', 'minha123');

    await gravar(fixture);

    const requisicao = controlador.expectOne('/autenticacao/trocar-senha');
    expect(requisicao.request.method).toBe('POST');
    expect(requisicao.request.body).toEqual({ novaSenha: 'minha123', senhaAtual: 'padrao123' });
    requisicao.flush(null, { status: 204, statusText: 'No Content' });
    await aguardar(fixture, () => !servicoDeAutenticacao.trocaDeSenhaPendente());

    expect(
      TestBed.inject(ServicoDeAvisos)
        .avisos()
        .map((aviso) => aviso.mensagem),
    ).toEqual(['Senha alterada com sucesso!']);
  });

  it('erro do backend deve aparecer no alerta e manter a pendência', async () => {
    const fixture = await montar();
    await digitar(fixture, 'senha-atual', 'errada1');
    await digitar(fixture, 'nova-senha', 'minha123');
    await digitar(fixture, 'confirmacao-senha', 'minha123');

    await gravar(fixture);
    controlador
      .expectOne('/autenticacao/trocar-senha')
      .flush(CORPO_400, { status: 400, statusText: 'Bad Request' });
    await aguardar(fixture, () => alerta(fixture).includes('A senha atual não confere!'));

    expect(servicoDeAutenticacao.trocaDeSenhaPendente()).toBe(true);
  });
});
