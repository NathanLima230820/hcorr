import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { interceptorDeErro } from '../../core/http/interceptor-de-erro';
import { Login } from './login';

const SESSAO = { login: 'admin', nome: 'Administrador', permissoes: [], token: 'jwt-de-teste' };

async function aguardar(fixture: ComponentFixture<Login>, condicao: () => boolean): Promise<void> {
  for (let tentativa = 0; tentativa < 50; tentativa += 1) {
    await fixture.whenStable();
    if (condicao()) {
      return;
    }
    await new Promise((resolve) => setTimeout(resolve));
  }
  throw new Error('A condição esperada pelo teste não aconteceu a tempo!');
}

describe('Login', () => {
  let controlador: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [
        provideHttpClient(withInterceptors([interceptorDeErro])),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    controlador = TestBed.inject(HttpTestingController);
  });

  function preencher(elemento: HTMLElement, id: string, valor: string): void {
    const campo = elemento.querySelector(`#${id}`) as HTMLInputElement;
    campo.value = valor;
    campo.dispatchEvent(new Event('input'));
  }

  function enviar(elemento: HTMLElement): void {
    (elemento.querySelector('form') as HTMLFormElement).dispatchEvent(
      new Event('submit', { cancelable: true }),
    );
  }

  it('deve ter rótulo associado a cada campo', async () => {
    const fixture = TestBed.createComponent(Login);
    await fixture.whenStable();

    const elemento = fixture.nativeElement as HTMLElement;
    expect(elemento.querySelector('label[for="login"]')?.textContent).toContain('Usuário');
    expect(elemento.querySelector('label[for="senha"]')?.textContent).toContain('Senha');
    expect(elemento.querySelector('#login')).toBeTruthy();
    expect(elemento.querySelector('#senha')).toBeTruthy();
  });

  it('enviar vazio deve criticar os campos e não chamar a API', async () => {
    const fixture = TestBed.createComponent(Login);
    await fixture.whenStable();

    const elemento = fixture.nativeElement as HTMLElement;
    enviar(elemento);
    await fixture.whenStable();

    expect(elemento.querySelector('#erro-login')?.textContent).toContain('Informe o usuário!');
    expect(elemento.querySelector('#erro-senha')?.textContent).toContain('Informe a senha!');
    controlador.expectNone('/autenticacao/login');
  });

  it('credencial correta deve emitir autenticou', async () => {
    const fixture = TestBed.createComponent(Login);
    await fixture.whenStable();

    let autenticou = 0;
    fixture.componentInstance.autenticou.subscribe(() => (autenticou += 1));

    const elemento = fixture.nativeElement as HTMLElement;
    preencher(elemento, 'login', 'admin');
    preencher(elemento, 'senha', 'admin');
    await fixture.whenStable();

    enviar(elemento);
    await fixture.whenStable();

    controlador.expectOne('/autenticacao/login').flush(SESSAO);
    await aguardar(fixture, () => autenticou === 1);

    expect(autenticou).toBe(1);
  });

  it('credencial inválida deve exibir a mensagem do backend em um alerta', async () => {
    const fixture = TestBed.createComponent(Login);
    await fixture.whenStable();

    const elemento = fixture.nativeElement as HTMLElement;
    preencher(elemento, 'login', 'admin');
    preencher(elemento, 'senha', 'errada');
    await fixture.whenStable();

    enviar(elemento);
    await fixture.whenStable();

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
    await aguardar(fixture, () => elemento.querySelector('[role="alert"]') !== null);

    expect(elemento.querySelector('[role="alert"]')?.textContent).toContain(
      'Usuário ou senha inválidos!',
    );
  });
});
