import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { interceptorDeErro } from '../../../../core/http/interceptor-de-erro';
import { CadastroDeUsuario } from './cadastro-de-usuario';

const EXISTENTE = {
  ativo: true,
  cpf: '52998224725',
  id: 7,
  login: 'nathan',
  nome: 'Nathan Lima',
};

async function aguardar(
  fixture: ComponentFixture<CadastroDeUsuario>,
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

describe('CadastroDeUsuario', () => {
  let controlador: HttpTestingController;
  let salvou: number;

  beforeEach(async () => {
    salvou = 0;

    await TestBed.configureTestingModule({
      imports: [CadastroDeUsuario],
      providers: [
        provideHttpClient(withInterceptors([interceptorDeErro])),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    controlador = TestBed.inject(HttpTestingController);
  });

  async function novo(): Promise<ComponentFixture<CadastroDeUsuario>> {
    const fixture = TestBed.createComponent(CadastroDeUsuario);
    fixture.componentRef.setInput('idDaAba', 'usuarios-cadastro');
    fixture.componentRef.setInput('aoSalvar', () => (salvou += 1));
    await fixture.whenStable();
    return fixture;
  }

  async function edicao(): Promise<ComponentFixture<CadastroDeUsuario>> {
    const fixture = TestBed.createComponent(CadastroDeUsuario);
    fixture.componentRef.setInput('idDaAba', 'usuarios-editar-7');
    fixture.componentRef.setInput('aoSalvar', () => (salvou += 1));
    fixture.componentRef.setInput('id', 7);
    await fixture.whenStable();
    controlador.expectOne('/usuarios/7/editar').flush(EXISTENTE);
    await fixture.whenStable();
    return fixture;
  }

  function preencher(
    fixture: ComponentFixture<CadastroDeUsuario>,
    id: string,
    valor: string,
  ): void {
    const campo = (fixture.nativeElement as HTMLElement).querySelector(
      `#${id}`,
    ) as HTMLInputElement;
    campo.value = valor;
    campo.dispatchEvent(new Event('input'));
  }

  function enviar(fixture: ComponentFixture<CadastroDeUsuario>): void {
    ((fixture.nativeElement as HTMLElement).querySelector('form') as HTMLFormElement).dispatchEvent(
      new Event('submit', { cancelable: true }),
    );
  }

  it('novo usuário deve nascer ativo e pedindo senha', async () => {
    const fixture = await novo();

    const elemento = fixture.nativeElement as HTMLElement;
    expect(elemento.textContent).toContain('Novo usuário');
    expect((elemento.querySelector('#ativo') as HTMLInputElement).checked).toBe(true);
    expect(elemento.querySelector('#senha')).toBeTruthy();
    expect(elemento.querySelector('#alterar-senha')).toBeNull();
  });

  it('novo sem senha deve criticar e não chamar a API', async () => {
    const fixture = await novo();

    preencher(fixture, 'nome', 'Mariana Souza');
    preencher(fixture, 'login', 'mariana');
    await fixture.whenStable();

    enviar(fixture);
    await fixture.whenStable();

    expect(
      (fixture.nativeElement as HTMLElement).querySelector('[role="alert"]')?.textContent,
    ).toContain('Informe a senha!');
    controlador.expectNone('/usuarios');
  });

  it('novo sem nome e sem login deve criticar os campos', async () => {
    const fixture = await novo();

    enviar(fixture);
    await fixture.whenStable();

    const elemento = fixture.nativeElement as HTMLElement;
    expect(elemento.querySelector('#erro-nome')?.textContent).toContain('Informe o nome!');
    expect(elemento.querySelector('#erro-login')?.textContent).toContain('Informe o login!');
    controlador.expectNone('/usuarios');
  });

  it('CPF com menos de 11 dígitos deve criticar', async () => {
    const fixture = await novo();

    preencher(fixture, 'nome', 'Mariana Souza');
    preencher(fixture, 'login', 'mariana');
    preencher(fixture, 'senha', 'segredo123');
    preencher(fixture, 'cpf', '12345');
    await fixture.whenStable();

    enviar(fixture);
    await fixture.whenStable();

    expect(
      (fixture.nativeElement as HTMLElement).querySelector('[role="alert"]')?.textContent,
    ).toContain('O CPF deve ter 11 dígitos!');
    controlador.expectNone('/usuarios');
  });

  it('novo válido deve criar, avisar a listagem e mandar o CPF só com dígitos', async () => {
    const fixture = await novo();

    preencher(fixture, 'nome', ' Mariana Souza ');
    preencher(fixture, 'login', ' mariana ');
    preencher(fixture, 'senha', 'segredo123');
    preencher(fixture, 'cpf', '529.982.247-25');
    await fixture.whenStable();

    enviar(fixture);
    await fixture.whenStable();

    const requisicao = controlador.expectOne('/usuarios');
    expect(requisicao.request.method).toBe('POST');
    expect(requisicao.request.body).toEqual({
      ativo: true,
      cpf: '52998224725',
      login: 'mariana',
      nome: 'Mariana Souza',
      senha: 'segredo123',
    });
    requisicao.flush({ ...EXISTENTE, id: 9 });
    await aguardar(fixture, () => salvou === 1);

    expect(salvou).toBe(1);
  });

  it('edição deve carregar os dados e não pedir senha', async () => {
    const fixture = await edicao();

    const elemento = fixture.nativeElement as HTMLElement;
    expect(elemento.textContent).toContain('Editar usuário');
    expect((elemento.querySelector('#nome') as HTMLInputElement).value).toBe('Nathan Lima');
    expect((elemento.querySelector('#login') as HTMLInputElement).value).toBe('nathan');
    expect((elemento.querySelector('#cpf') as HTMLInputElement).value).toBe('52998224725');
    expect(elemento.querySelector('#senha')).toBeNull();
    expect(elemento.querySelector('#alterar-senha')).toBeTruthy();
  });

  it('salvar edição sem alterar senha não deve mandar o campo senha', async () => {
    const fixture = await edicao();

    preencher(fixture, 'nome', 'Nathan Lima Silva');
    await fixture.whenStable();

    enviar(fixture);
    await fixture.whenStable();

    const requisicao = controlador.expectOne('/usuarios/7');
    expect(requisicao.request.method).toBe('PUT');
    expect(requisicao.request.body).toEqual({
      ativo: true,
      cpf: '52998224725',
      login: 'nathan',
      nome: 'Nathan Lima Silva',
    });
    expect(Object.keys(requisicao.request.body as object)).not.toContain('senha');
    requisicao.flush(EXISTENTE);
    await aguardar(fixture, () => salvou === 1);
  });

  it('marcar alterar a senha deve exibir o campo e mandar a senha nova', async () => {
    const fixture = await edicao();

    const elemento = fixture.nativeElement as HTMLElement;
    (elemento.querySelector('#alterar-senha') as HTMLInputElement).click();
    await fixture.whenStable();

    expect(elemento.querySelector('#senha')).toBeTruthy();

    preencher(fixture, 'senha', 'outrasenha9');
    await fixture.whenStable();

    enviar(fixture);
    await fixture.whenStable();

    const requisicao = controlador.expectOne('/usuarios/7');
    expect(requisicao.request.body).toMatchObject({ senha: 'outrasenha9' });
    requisicao.flush(EXISTENTE);
    await aguardar(fixture, () => salvou === 1);
  });

  it('erro do backend deve aparecer em alerta e manter a aba aberta', async () => {
    const fixture = await edicao();

    enviar(fixture);
    await fixture.whenStable();

    controlador.expectOne('/usuarios/7').flush(
      {
        caminho: '/api/usuarios/7',
        campos: [],
        erro: 'Regra de negócio',
        instante: '2026-12-03T08:30:00',
        mensagem: 'Já existe usuário com este login!',
        status: 400,
      },
      { status: 400, statusText: 'Bad Request' },
    );
    await aguardar(
      fixture,
      () => (fixture.nativeElement as HTMLElement).querySelector('[role="alert"]') !== null,
    );

    expect(
      (fixture.nativeElement as HTMLElement).querySelector('[role="alert"]')?.textContent,
    ).toContain('Já existe usuário com este login!');
    expect(salvou).toBe(0);
  });
});
