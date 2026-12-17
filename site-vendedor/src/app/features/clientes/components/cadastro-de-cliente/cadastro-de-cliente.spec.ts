import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { ServicoDeAvisos } from '../../../../core/avisos/servico-de-avisos';
import { interceptorDeErro } from '../../../../core/http/interceptor-de-erro';
import { ClienteEdicao } from '../../models/cliente';
import { CadastroDeCliente } from './cadastro-de-cliente';

const MARIANA: ClienteEdicao = {
  ativo: true,
  bairro: null,
  celular: '11999998888',
  cep: '01310100',
  cidade: 'São Paulo',
  complemento: null,
  dataNascimento: '1990-05-10',
  documento: '52998224725',
  email: 'mariana@exemplo.com.br',
  id: 7,
  logradouro: 'Avenida Paulista',
  nome: 'Mariana Souza',
  nomeContato: null,
  nomeFantasia: null,
  numero: '1000',
  sexo: 'FEMININO',
  telefone: null,
  tipo: 'PESSOA_FISICA',
  uf: 'SP',
};

async function aguardar(
  fixture: ComponentFixture<CadastroDeCliente>,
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

describe('CadastroDeCliente do site', () => {
  let controlador: HttpTestingController;
  let navegacoes: unknown[][];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CadastroDeCliente],
      providers: [
        provideHttpClient(withInterceptors([interceptorDeErro])),
        provideHttpClientTesting(),
        provideRouter([]),
      ],
    }).compileComponents();

    controlador = TestBed.inject(HttpTestingController);
    navegacoes = [];
    const roteador = TestBed.inject(Router);
    roteador.navigate = (comandos: unknown[]) => {
      navegacoes.push(comandos);
      return Promise.resolve(true);
    };
  });

  function elementoDe(fixture: ComponentFixture<CadastroDeCliente>): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  function campo(fixture: ComponentFixture<CadastroDeCliente>, id: string): HTMLInputElement {
    return elementoDe(fixture).querySelector(`#${id}`) as HTMLInputElement;
  }

  async function preencher(
    fixture: ComponentFixture<CadastroDeCliente>,
    id: string,
    valor: string,
  ): Promise<void> {
    const alvo = campo(fixture, id);
    alvo.value = valor;
    alvo.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  async function enviar(fixture: ComponentFixture<CadastroDeCliente>): Promise<void> {
    (elementoDe(fixture).querySelector('form') as HTMLFormElement).dispatchEvent(
      new Event('submit', { cancelable: true }),
    );
    await fixture.whenStable();
  }

  it('novo deve salvar no portal, avisar e voltar para a lista', async () => {
    const fixture = TestBed.createComponent(CadastroDeCliente);
    await fixture.whenStable();

    expect(elementoDe(fixture).textContent).toContain('Novo cliente');
    campo(fixture, 'tipo-PESSOA_FISICA').click();
    await fixture.whenStable();
    await preencher(fixture, 'documento', '52998224725');
    await preencher(fixture, 'nome', 'Mariana Souza');
    await preencher(fixture, 'data-nascimento', '1990-05-10');
    campo(fixture, 'sexo-FEMININO').click();
    await fixture.whenStable();

    await enviar(fixture);

    const requisicao = controlador.expectOne('/portal/clientes');
    expect(requisicao.request.method).toBe('POST');
    expect(requisicao.request.body).toMatchObject({
      documento: '52998224725',
      nome: 'Mariana Souza',
      sexo: 'FEMININO',
      tipo: 'PESSOA_FISICA',
    });
    requisicao.flush({
      ativo: true,
      documento: '52998224725',
      id: 7,
      nome: 'Mariana Souza',
      tipo: 'PESSOA_FISICA',
    });
    await aguardar(fixture, () => navegacoes.length === 1);

    expect(navegacoes).toEqual([['/clientes']]);
    expect(
      TestBed.inject(ServicoDeAvisos)
        .avisos()
        .map((aviso) => aviso.mensagem),
    ).toEqual(['Cliente salvo com sucesso!']);
  });

  it('edição deve carregar pelo id da rota e salvar com PUT', async () => {
    const fixture = TestBed.createComponent(CadastroDeCliente);
    fixture.componentRef.setInput('id', '7');
    await fixture.whenStable();
    controlador.expectOne('/portal/clientes/7/editar').flush(MARIANA);
    await aguardar(fixture, () => elementoDe(fixture).querySelector('form') !== null);

    expect(elementoDe(fixture).textContent).toContain('Editar cliente');
    expect(campo(fixture, 'nome').value).toBe('Mariana Souza');

    await enviar(fixture);

    const requisicao = controlador.expectOne('/portal/clientes/7');
    expect(requisicao.request.method).toBe('PUT');
    requisicao.flush({ ...MARIANA });
    await aguardar(fixture, () => navegacoes.length === 1);
  });

  it('cliente de outro vendedor deve mostrar o erro do backend', async () => {
    const fixture = TestBed.createComponent(CadastroDeCliente);
    fixture.componentRef.setInput('id', '9');
    await fixture.whenStable();
    controlador.expectOne('/portal/clientes/9/editar').flush(
      {
        caminho: '/api/portal/clientes/9/editar',
        campos: [],
        erro: 'Não encontrado',
        instante: '2026-12-17T08:30:00',
        mensagem: 'Cliente não encontrado!',
        status: 404,
      },
      { status: 404, statusText: 'Not Found' },
    );
    await aguardar(
      fixture,
      () =>
        elementoDe(fixture)
          .querySelector('[role="alert"]')
          ?.textContent?.includes('Cliente não encontrado!') ?? false,
    );
  });

  it('mudar o CEP deve trocar o endereço todo e manter número e complemento', async () => {
    const fixture = TestBed.createComponent(CadastroDeCliente);
    await fixture.whenStable();
    campo(fixture, 'tipo-PESSOA_FISICA').click();
    await fixture.whenStable();
    await preencher(fixture, 'cidade', 'Minha Cidade');
    await preencher(fixture, 'numero', '1000');
    await preencher(fixture, 'complemento', 'apto 12');

    await preencher(fixture, 'cep', '01310100');
    controlador.expectOne('/enderecos/cep/01310100').flush({
      bairro: 'Bela Vista',
      cep: '01310100',
      cidade: 'São Paulo',
      complemento: null,
      logradouro: 'Avenida Paulista',
      uf: 'SP',
    });
    await fixture.whenStable();

    expect(campo(fixture, 'cidade').value).toBe('São Paulo');
    expect(campo(fixture, 'logradouro').value).toBe('Avenida Paulista');
    expect(campo(fixture, 'numero').value).toBe('1000');
    expect(campo(fixture, 'complemento').value).toBe('apto 12');
  });

  it('não deve ter botão de excluir e Cancelar deve voltar para a lista', async () => {
    const fixture = TestBed.createComponent(CadastroDeCliente);
    await fixture.whenStable();

    const botoes = [...elementoDe(fixture).querySelectorAll('button')];
    expect(botoes.some((botao) => botao.textContent?.includes('Excluir'))).toBe(false);
    (botoes.find((botao) => botao.textContent?.trim() === 'Cancelar') as HTMLButtonElement).click();

    expect(navegacoes).toEqual([['/clientes']]);
  });
});
