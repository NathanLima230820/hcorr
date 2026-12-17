import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServicoDeAvisos } from '../../../../core/avisos/servico-de-avisos';
import { interceptorDeErro } from '../../../../core/http/interceptor-de-erro';
import { Menu, Operacao } from '../../../../core/permissoes/permissao';
import { ServicoDePermissoes } from '../../../../core/permissoes/servico-de-permissoes';
import { UsuarioEdicao } from '../../models/usuario';
import { CadastroDeUsuario } from './cadastro-de-usuario';

const EXISTENTE: UsuarioEdicao = {
  administrador: false,
  ativo: true,
  cpf: '52998224725',
  id: 7,
  login: 'nathan',
  nome: 'Nathan Lima',
  perfilAcessoId: 3,
  perfilAcessoNome: 'Vendedor',
  vendedor: false,
};

const DE_VENDEDOR: UsuarioEdicao = {
  ...EXISTENTE,
  cpf: null,
  login: 'nlima',
  perfilAcessoId: null,
  perfilAcessoNome: null,
  vendedor: true,
};

const PERFIS = [
  { id: 2, nome: 'Atendente' },
  { id: 3, nome: 'Vendedor' },
];

const TODAS = ['USUARIOS:ALTERACAO', 'USUARIOS:INCLUSAO', 'USUARIOS:LEITURA'];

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
  let concedidas: string[];
  let controlador: HttpTestingController;
  let salvou: number;

  beforeEach(async () => {
    concedidas = TODAS;
    salvou = 0;

    await TestBed.configureTestingModule({
      imports: [CadastroDeUsuario],
      providers: [
        provideHttpClient(withInterceptors([interceptorDeErro])),
        provideHttpClientTesting(),
        {
          provide: ServicoDePermissoes,
          useValue: {
            pode: (menu: Menu, operacao: Operacao) => concedidas.includes(`${menu}:${operacao}`),
          },
        },
      ],
    }).compileComponents();

    controlador = TestBed.inject(HttpTestingController);
  });

  function elementoDe(fixture: ComponentFixture<CadastroDeUsuario>): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  async function novo(): Promise<ComponentFixture<CadastroDeUsuario>> {
    const fixture = TestBed.createComponent(CadastroDeUsuario);
    fixture.componentRef.setInput('idDaAba', 'usuarios-cadastro');
    fixture.componentRef.setInput('aoSalvar', () => (salvou += 1));
    await fixture.whenStable();
    controlador.expectOne('/perfis-acesso/selecao').flush(PERFIS);
    await aguardar(fixture, () => elementoDe(fixture).querySelector('form') !== null);
    return fixture;
  }

  async function edicao(
    usuario: UsuarioEdicao = EXISTENTE,
  ): Promise<ComponentFixture<CadastroDeUsuario>> {
    const fixture = TestBed.createComponent(CadastroDeUsuario);
    fixture.componentRef.setInput('idDaAba', 'usuarios-editar-7');
    fixture.componentRef.setInput('aoSalvar', () => (salvou += 1));
    fixture.componentRef.setInput('id', 7);
    await fixture.whenStable();
    controlador.expectOne('/perfis-acesso/selecao').flush(PERFIS);
    controlador.expectOne('/usuarios/7/editar').flush(usuario);
    await aguardar(fixture, () => elementoDe(fixture).querySelector('form') !== null);
    return fixture;
  }

  function preencher(
    fixture: ComponentFixture<CadastroDeUsuario>,
    id: string,
    valor: string,
  ): void {
    const campo = elementoDe(fixture).querySelector(`#${id}`) as HTMLInputElement;
    campo.value = valor;
    campo.dispatchEvent(new Event('input'));
  }

  function escolherPerfil(fixture: ComponentFixture<CadastroDeUsuario>, valor: string): void {
    const combo = elementoDe(fixture).querySelector('#perfil') as HTMLSelectElement;
    combo.value = valor;
    combo.dispatchEvent(new Event('change'));
  }

  function enviar(fixture: ComponentFixture<CadastroDeUsuario>): void {
    (elementoDe(fixture).querySelector('form') as HTMLFormElement).dispatchEvent(
      new Event('submit', { cancelable: true }),
    );
  }

  function alerta(fixture: ComponentFixture<CadastroDeUsuario>): string | undefined {
    return elementoDe(fixture).querySelector('[role="alert"]')?.textContent ?? undefined;
  }

  function opcoesDoPerfil(fixture: ComponentFixture<CadastroDeUsuario>): string[] {
    return [...elementoDe(fixture).querySelectorAll('#perfil option')].map(
      (opcao) => opcao.textContent?.trim() ?? '',
    );
  }

  it('novo usuário deve nascer ativo, pedindo senha e sem perfil escolhido', async () => {
    const fixture = await novo();

    const elemento = elementoDe(fixture);
    expect(elemento.textContent).toContain('Novo usuário');
    expect((elemento.querySelector('#ativo') as HTMLInputElement).checked).toBe(true);
    expect(elemento.querySelector('#senha')).toBeTruthy();
    expect(elemento.querySelector('#alterar-senha')).toBeNull();
    expect(opcoesDoPerfil(fixture)).toEqual(['Selecione', 'Atendente', 'Vendedor']);
    expect((elemento.querySelector('#perfil') as HTMLSelectElement).value).toBe('');
  });

  it('novo sem perfil deve criticar e não chamar a API', async () => {
    const fixture = await novo();

    preencher(fixture, 'nome', 'Mariana Souza');
    preencher(fixture, 'login', 'mariana');
    preencher(fixture, 'senha', 'segredo123');
    await fixture.whenStable();

    enviar(fixture);
    await fixture.whenStable();

    expect(alerta(fixture)).toContain('Selecione o perfil de acesso!');
    controlador.expectNone('/usuarios');
  });

  it('novo sem senha deve criticar e não chamar a API', async () => {
    const fixture = await novo();

    preencher(fixture, 'nome', 'Mariana Souza');
    preencher(fixture, 'login', 'mariana');
    escolherPerfil(fixture, '3');
    await fixture.whenStable();

    enviar(fixture);
    await fixture.whenStable();

    expect(alerta(fixture)).toContain('Informe a senha!');
    controlador.expectNone('/usuarios');
  });

  it('novo sem nome e sem login deve criticar os campos', async () => {
    const fixture = await novo();

    enviar(fixture);
    await fixture.whenStable();

    const elemento = elementoDe(fixture);
    expect(elemento.querySelector('#erro-nome')?.textContent).toContain('Informe o nome!');
    expect(elemento.querySelector('#erro-login')?.textContent).toContain('Informe o login!');
    controlador.expectNone('/usuarios');
  });

  it('o CPF deve ganhar a máscara enquanto digita', async () => {
    const fixture = await novo();

    preencher(fixture, 'cpf', '5299822');
    await fixture.whenStable();

    const campo = elementoDe(fixture).querySelector('#cpf') as HTMLInputElement;
    expect(campo.value).toBe('529.982.2');

    preencher(fixture, 'cpf', '529.982.247-25x');
    await fixture.whenStable();

    expect(campo.value).toBe('529.982.247-25');
  });

  it('CPF com menos de 11 dígitos deve criticar', async () => {
    const fixture = await novo();

    preencher(fixture, 'nome', 'Mariana Souza');
    preencher(fixture, 'login', 'mariana');
    preencher(fixture, 'senha', 'segredo123');
    preencher(fixture, 'cpf', '12345');
    escolherPerfil(fixture, '3');
    await fixture.whenStable();

    enviar(fixture);
    await fixture.whenStable();

    expect(alerta(fixture)).toContain('O CPF deve ter 11 dígitos!');
    controlador.expectNone('/usuarios');
  });

  it('novo válido deve criar com o perfil, o CPF só com dígitos e avisar a listagem', async () => {
    const fixture = await novo();

    preencher(fixture, 'nome', ' Mariana Souza ');
    preencher(fixture, 'login', ' mariana ');
    preencher(fixture, 'senha', 'segredo123');
    preencher(fixture, 'cpf', '529.982.247-25');
    escolherPerfil(fixture, '3');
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
      perfilAcessoId: 3,
      senha: 'segredo123',
    });
    requisicao.flush({ ...EXISTENTE, id: 9 });
    await aguardar(fixture, () => salvou === 1);

    expect(
      TestBed.inject(ServicoDeAvisos)
        .avisos()
        .map((aviso) => aviso.mensagem),
    ).toEqual(['Usuário salvo com sucesso!']);
  });

  it('edição deve carregar os dados com o perfil escolhido e não pedir senha', async () => {
    const fixture = await edicao();

    const elemento = elementoDe(fixture);
    expect(elemento.textContent).toContain('Editar usuário');
    expect((elemento.querySelector('#nome') as HTMLInputElement).value).toBe('Nathan Lima');
    expect((elemento.querySelector('#cpf') as HTMLInputElement).value).toBe('529.982.247-25');
    expect((elemento.querySelector('#perfil') as HTMLSelectElement).value).toBe('3');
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
      perfilAcessoId: 3,
    });
    requisicao.flush(EXISTENTE);
    await aguardar(fixture, () => salvou === 1);
  });

  it('marcar alterar a senha deve exibir o campo e mandar a senha nova', async () => {
    const fixture = await edicao();

    const elemento = elementoDe(fixture);
    (elemento.querySelector('#alterar-senha') as HTMLInputElement).click();
    await fixture.whenStable();

    preencher(fixture, 'senha', 'outrasenha9');
    await fixture.whenStable();

    enviar(fixture);
    await fixture.whenStable();

    const requisicao = controlador.expectOne('/usuarios/7');
    expect(requisicao.request.body).toMatchObject({ senha: 'outrasenha9' });
    requisicao.flush(EXISTENTE);
    await aguardar(fixture, () => salvou === 1);
  });

  it('perfil que ficou inativo deve aparecer marcado como inativo', async () => {
    const fixture = await edicao({ ...EXISTENTE, perfilAcessoId: 8, perfilAcessoNome: 'Antigo' });

    expect(opcoesDoPerfil(fixture)).toEqual([
      'Selecione',
      'Antigo (inativo)',
      'Atendente',
      'Vendedor',
    ]);
    expect((elementoDe(fixture).querySelector('#perfil') as HTMLSelectElement).value).toBe('8');
  });

  it('usuário administrador não deve mostrar o combo de perfil nem o ativo', async () => {
    const fixture = await edicao({
      ...EXISTENTE,
      administrador: true,
      perfilAcessoId: null,
      perfilAcessoNome: null,
    });

    const elemento = elementoDe(fixture);
    expect(elemento.querySelector('#perfil')).toBeNull();
    expect(elemento.querySelector('#ativo')).toBeNull();
    expect(elemento.textContent).not.toContain('Administrador');

    enviar(fixture);
    await fixture.whenStable();

    const requisicao = controlador.expectOne('/usuarios/7');
    expect(requisicao.request.body).toMatchObject({ perfilAcessoId: null });
    requisicao.flush(EXISTENTE);
    await aguardar(fixture, () => salvou === 1);
  });

  it('só leitura deve abrir travado, sem Salvar e com Fechar', async () => {
    concedidas = ['USUARIOS:LEITURA'];
    const fixture = await edicao();

    const elemento = elementoDe(fixture);
    const botoes = [...elemento.querySelectorAll('button')].map((botao) =>
      botao.textContent?.trim(),
    );
    expect(elemento.textContent).toContain('Visualizar usuário');
    expect((elemento.querySelector('fieldset') as HTMLFieldSetElement).disabled).toBe(true);
    expect(botoes).toEqual(['Fechar']);
    expect(elemento.querySelector('#alterar-senha')).toBeNull();

    enviar(fixture);
    await fixture.whenStable();

    controlador.expectNone('/usuarios/7');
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
    await aguardar(fixture, () => elementoDe(fixture).querySelector('[role="alert"]') !== null);

    expect(alerta(fixture)).toContain('Já existe usuário com este login!');
    expect(salvou).toBe(0);
  });

  it('usuário de vendedor deve abrir com o aviso em modal e os campos travados', async () => {
    const fixture = await edicao(DE_VENDEDOR);

    const elemento = elementoDe(fixture);
    const modal = elemento.querySelector('[role="dialog"]') as HTMLElement;
    expect(modal.textContent).toContain('Usuário de vendedor');
    expect(modal.textContent).toContain('use a tela de Vendedores');
    expect(elemento.textContent).toContain('Visualizar usuário');
    expect((elemento.querySelector('form fieldset') as HTMLFieldSetElement).disabled).toBe(true);
    expect(elemento.querySelector('#perfil')).toBeNull();
    expect(elemento.querySelector('#alterar-senha')).toBeNull();

    const entendi = [...modal.querySelectorAll('button')].find(
      (botao) => botao.textContent?.trim() === 'Entendi',
    ) as HTMLButtonElement;
    entendi.click();
    await fixture.whenStable();

    const botoes = [...elemento.querySelectorAll('form button')].map((botao) =>
      botao.textContent?.trim(),
    );
    expect(elemento.querySelector('[role="dialog"]')).toBeNull();
    expect(botoes).toEqual(['Fechar', 'Redefinir senha']);
  });

  it('redefinir a senha do vendedor deve pedir confirmação, chamar a API e avisar', async () => {
    const fixture = await edicao(DE_VENDEDOR);
    const elemento = elementoDe(fixture);
    (elemento.querySelector('[role="dialog"] button') as HTMLButtonElement).click();
    await fixture.whenStable();

    const redefinir = [...elemento.querySelectorAll('form button')].find(
      (botao) => botao.textContent?.trim() === 'Redefinir senha',
    ) as HTMLButtonElement;
    redefinir.click();
    await fixture.whenStable();

    const dialogo = elemento.querySelector('[role="alertdialog"], [role="dialog"]') as HTMLElement;
    expect(dialogo.textContent).toContain('Voltar a senha de Nathan Lima para a senha padrão?');
    controlador.expectNone('/usuarios/7/redefinir-senha');

    const confirmar = [...dialogo.querySelectorAll('button')].find(
      (botao) => botao.textContent?.trim() === 'Redefinir',
    ) as HTMLButtonElement;
    confirmar.click();
    await fixture.whenStable();

    const requisicao = controlador.expectOne('/usuarios/7/redefinir-senha');
    expect(requisicao.request.method).toBe('POST');
    requisicao.flush(null, { status: 204, statusText: 'No Content' });
    await aguardar(fixture, () => TestBed.inject(ServicoDeAvisos).avisos().length === 1);

    expect(
      TestBed.inject(ServicoDeAvisos)
        .avisos()
        .map((aviso) => aviso.mensagem),
    ).toEqual(['Senha redefinida com sucesso!']);
  });

  it('sem permissão de alteração não deve mostrar o Redefinir senha', async () => {
    concedidas = ['USUARIOS:LEITURA'];
    const fixture = await edicao(DE_VENDEDOR);

    expect(elementoDe(fixture).textContent).not.toContain('Redefinir senha');
  });
});
