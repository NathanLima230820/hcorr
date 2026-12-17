import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServicoDeAvisos } from '../../../../core/avisos/servico-de-avisos';
import { interceptorDeErro } from '../../../../core/http/interceptor-de-erro';
import { Menu, Operacao } from '../../../../core/permissoes/permissao';
import { ServicoDePermissoes } from '../../../../core/permissoes/servico-de-permissoes';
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
  vendedorNome: null,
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

describe('CadastroDeCliente', () => {
  let concedidas: string[];
  let controlador: HttpTestingController;
  let salvou: number;

  beforeEach(async () => {
    concedidas = ['CLIENTES:ALTERACAO', 'CLIENTES:INCLUSAO'];
    salvou = 0;

    await TestBed.configureTestingModule({
      imports: [CadastroDeCliente],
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

  function elementoDe(fixture: ComponentFixture<CadastroDeCliente>): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  function campo(fixture: ComponentFixture<CadastroDeCliente>, id: string): HTMLInputElement {
    return elementoDe(fixture).querySelector(`#${id}`) as HTMLInputElement;
  }

  async function novo(): Promise<ComponentFixture<CadastroDeCliente>> {
    const fixture = TestBed.createComponent(CadastroDeCliente);
    fixture.componentRef.setInput('idDaAba', 'clientes-cadastro');
    fixture.componentRef.setInput('aoSalvar', () => (salvou += 1));
    await fixture.whenStable();
    return fixture;
  }

  async function edicao(): Promise<ComponentFixture<CadastroDeCliente>> {
    const fixture = TestBed.createComponent(CadastroDeCliente);
    fixture.componentRef.setInput('idDaAba', 'clientes-editar-7');
    fixture.componentRef.setInput('aoSalvar', () => (salvou += 1));
    fixture.componentRef.setInput('id', 7);
    await fixture.whenStable();
    controlador.expectOne('/clientes/7/editar').flush(MARIANA);
    await aguardar(fixture, () => elementoDe(fixture).querySelector('form') !== null);
    return fixture;
  }

  async function escolherTipo(
    fixture: ComponentFixture<CadastroDeCliente>,
    tipo: 'PESSOA_FISICA' | 'PESSOA_JURIDICA',
  ): Promise<void> {
    campo(fixture, `tipo-${tipo}`).click();
    await fixture.whenStable();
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

  function alerta(fixture: ComponentFixture<CadastroDeCliente>): string {
    return elementoDe(fixture).querySelector('[role="alert"]')?.textContent ?? '';
  }

  it('novo deve começar só com a escolha do tipo', async () => {
    const fixture = await novo();

    const elemento = elementoDe(fixture);
    expect(elemento.querySelector('fieldset legend')?.textContent?.trim()).toBe('Tipo de cliente');
    expect(campo(fixture, 'tipo-PESSOA_FISICA').checked).toBe(false);
    expect(campo(fixture, 'tipo-PESSOA_JURIDICA').checked).toBe(false);
    expect(campo(fixture, 'documento')).toBeNull();
    expect(elemento.textContent).toContain('Selecione o tipo de cliente para continuar.');
  });

  it('pessoa física deve mostrar CPF, nome, nascimento e sexo', async () => {
    const fixture = await novo();
    await escolherTipo(fixture, 'PESSOA_FISICA');

    const elemento = elementoDe(fixture);
    expect(elemento.querySelector('label[for="documento"]')?.textContent?.trim()).toBe('CPF');
    expect(elemento.querySelector('label[for="nome"]')?.textContent?.trim()).toBe('Nome');
    expect(campo(fixture, 'data-nascimento').type).toBe('date');
    expect(campo(fixture, 'sexo-FEMININO')).toBeTruthy();
    expect(campo(fixture, 'nome-fantasia')).toBeNull();
  });

  it('pessoa jurídica deve mostrar CNPJ, razão social, nome fantasia e contato', async () => {
    const fixture = await novo();
    await escolherTipo(fixture, 'PESSOA_JURIDICA');

    const elemento = elementoDe(fixture);
    expect(elemento.querySelector('label[for="documento"]')?.textContent?.trim()).toBe('CNPJ');
    expect(elemento.querySelector('label[for="nome"]')?.textContent?.trim()).toBe('Razão social');
    expect(campo(fixture, 'nome-fantasia')).toBeTruthy();
    expect(campo(fixture, 'nome-contato')).toBeTruthy();
    expect(campo(fixture, 'data-nascimento')).toBeNull();
    expect(campo(fixture, 'sexo-FEMININO')).toBeNull();
  });

  it('documento, telefone e CEP devem ganhar máscara ao digitar', async () => {
    const fixture = await novo();
    await escolherTipo(fixture, 'PESSOA_JURIDICA');

    await preencher(fixture, 'documento', '11222333000181');
    await preencher(fixture, 'telefone', '1133334444');
    await preencher(fixture, 'celular', '11999998888');
    await preencher(fixture, 'cep', '0131');

    expect(campo(fixture, 'documento').value).toBe('11.222.333/0001-81');
    expect(campo(fixture, 'telefone').value).toBe('(11) 3333-4444');
    expect(campo(fixture, 'celular').value).toBe('(11) 99999-8888');
    expect(campo(fixture, 'cep').value).toBe('0131');
    controlador.expectNone((pedido) => pedido.url.startsWith('/enderecos'));
  });

  it('trocar o tipo deve limpar o documento', async () => {
    const fixture = await novo();
    await escolherTipo(fixture, 'PESSOA_FISICA');
    await preencher(fixture, 'documento', '52998224725');

    await escolherTipo(fixture, 'PESSOA_JURIDICA');

    expect(campo(fixture, 'documento').value).toBe('');
  });

  it('CEP completo deve trocar o endereço todo e manter número e complemento', async () => {
    const fixture = await novo();
    await escolherTipo(fixture, 'PESSOA_FISICA');
    await preencher(fixture, 'cidade', 'Minha Cidade');
    await preencher(fixture, 'bairro', 'Meu Bairro');
    await preencher(fixture, 'numero', '1000');
    await preencher(fixture, 'complemento', 'apto 12');

    await preencher(fixture, 'cep', '01310100');
    expect(elementoDe(fixture).querySelector('#situacao-do-cep')?.textContent).toContain(
      'Buscando o endereço...',
    );

    controlador.expectOne('/enderecos/cep/01310100').flush({
      bairro: 'Bela Vista',
      cep: '01310100',
      cidade: 'São Paulo',
      complemento: null,
      logradouro: 'Avenida Paulista',
      uf: 'SP',
    });
    await fixture.whenStable();

    expect(campo(fixture, 'cep').value).toBe('01310-100');
    expect(campo(fixture, 'logradouro').value).toBe('Avenida Paulista');
    expect(campo(fixture, 'bairro').value).toBe('Bela Vista');
    expect(campo(fixture, 'cidade').value).toBe('São Paulo');
    expect(campo(fixture, 'numero').value).toBe('1000');
    expect(campo(fixture, 'complemento').value).toBe('apto 12');
    expect((elementoDe(fixture).querySelector('#uf') as HTMLSelectElement).value).toBe('SP');
  });

  it('trocar o CEP deve trocar o endereço de novo e limpar o que o CEP não tem', async () => {
    const fixture = await novo();
    await escolherTipo(fixture, 'PESSOA_FISICA');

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

    await preencher(fixture, 'cep', '29900000');
    controlador.expectOne('/enderecos/cep/29900000').flush({
      bairro: null,
      cep: '29900000',
      cidade: 'Linhares',
      complemento: null,
      logradouro: null,
      uf: 'ES',
    });
    await fixture.whenStable();

    expect(campo(fixture, 'logradouro').value).toBe('');
    expect(campo(fixture, 'bairro').value).toBe('');
    expect(campo(fixture, 'cidade').value).toBe('Linhares');
    expect((elementoDe(fixture).querySelector('#uf') as HTMLSelectElement).value).toBe('ES');
  });

  it('falha na busca do CEP deve mostrar a mensagem e deixar preencher à mão', async () => {
    const fixture = await novo();
    await escolherTipo(fixture, 'PESSOA_FISICA');

    await preencher(fixture, 'cep', '01310100');
    controlador.expectOne('/enderecos/cep/01310100').flush(
      {
        caminho: '/api/enderecos/cep/01310100',
        campos: [],
        erro: 'Serviço externo indisponível',
        instante: '2026-12-10T08:30:00',
        mensagem: 'Não foi possível buscar o CEP. Preencha o endereço manualmente!',
        status: 503,
      },
      { status: 503, statusText: 'Service Unavailable' },
    );
    await fixture.whenStable();

    expect(elementoDe(fixture).querySelector('#situacao-do-cep')?.textContent).toContain(
      'Não foi possível buscar o CEP. Preencha o endereço manualmente!',
    );
    expect(campo(fixture, 'logradouro').disabled).toBe(false);
  });

  it('pessoa física sem nascimento ou sem sexo deve criticar', async () => {
    const fixture = await novo();
    await escolherTipo(fixture, 'PESSOA_FISICA');
    await preencher(fixture, 'documento', '52998224725');
    await preencher(fixture, 'nome', 'Mariana Souza');

    await enviar(fixture);
    expect(alerta(fixture)).toContain('Informe a data de nascimento!');

    await preencher(fixture, 'data-nascimento', '1990-05-10');
    await enviar(fixture);
    expect(alerta(fixture)).toContain('Selecione o sexo!');
    controlador.expectNone('/clientes');
  });

  it('pessoa física completa deve mandar só dígitos e limpar os campos de PJ', async () => {
    const fixture = await novo();
    await escolherTipo(fixture, 'PESSOA_FISICA');
    await preencher(fixture, 'documento', '52998224725');
    await preencher(fixture, 'nome', ' Mariana Souza ');
    await preencher(fixture, 'data-nascimento', '1990-05-10');
    campo(fixture, 'sexo-FEMININO').click();
    await preencher(fixture, 'celular', '11999998888');
    await fixture.whenStable();

    await enviar(fixture);

    const requisicao = controlador.expectOne('/clientes');
    expect(requisicao.request.method).toBe('POST');
    expect(requisicao.request.body).toMatchObject({
      celular: '11999998888',
      dataNascimento: '1990-05-10',
      documento: '52998224725',
      email: null,
      nome: 'Mariana Souza',
      nomeContato: null,
      nomeFantasia: null,
      sexo: 'FEMININO',
      tipo: 'PESSOA_FISICA',
    });
    requisicao.flush({ ...MARIANA });
    await aguardar(fixture, () => salvou === 1);

    expect(
      TestBed.inject(ServicoDeAvisos)
        .avisos()
        .map((aviso) => aviso.mensagem),
    ).toEqual(['Cliente salvo com sucesso!']);
  });

  it('e-mail sem formato e CNPJ incompleto devem criticar', async () => {
    const fixture = await novo();
    await escolherTipo(fixture, 'PESSOA_JURIDICA');
    await preencher(fixture, 'documento', '1122233');
    await preencher(fixture, 'nome', 'Acme');

    await enviar(fixture);
    expect(alerta(fixture)).toContain('O CNPJ deve ter 14 dígitos!');

    await preencher(fixture, 'documento', '11222333000181');
    await preencher(fixture, 'email', 'sem-arroba');
    await enviar(fixture);
    expect(alerta(fixture)).toContain('Informe um e-mail válido!');
    controlador.expectNone('/clientes');
  });

  it('edição deve carregar mascarado, travar o tipo e salvar com PUT', async () => {
    const fixture = await edicao();

    expect(elementoDe(fixture).textContent).toContain('Editar cliente');
    expect(campo(fixture, 'tipo-PESSOA_FISICA').checked).toBe(true);
    expect(campo(fixture, 'documento').value).toBe('529.982.247-25');
    expect(campo(fixture, 'celular').value).toBe('(11) 99999-8888');
    expect(campo(fixture, 'cep').value).toBe('01310-100');
    expect(campo(fixture, 'data-nascimento').value).toBe('1990-05-10');
    expect(campo(fixture, 'sexo-FEMININO').checked).toBe(true);
    const tipos = campo(fixture, 'tipo-PESSOA_FISICA').closest('fieldset') as HTMLFieldSetElement;
    expect(tipos.disabled).toBe(true);

    await enviar(fixture);

    const requisicao = controlador.expectOne('/clientes/7');
    expect(requisicao.request.method).toBe('PUT');
    expect(requisicao.request.body).toMatchObject({ cep: '01310100', uf: 'SP' });
    requisicao.flush({ ...MARIANA });
    await aguardar(fixture, () => salvou === 1);
  });

  it('só leitura deve abrir travado e com Fechar', async () => {
    concedidas = ['CLIENTES:LEITURA'];
    const fixture = await edicao();

    const elemento = elementoDe(fixture);
    const botoes = [...elemento.querySelectorAll('button')].map((botao) =>
      botao.textContent?.trim(),
    );
    expect(elemento.textContent).toContain('Visualizar cliente');
    expect((elemento.querySelector('form > fieldset') as HTMLFieldSetElement).disabled).toBe(true);
    expect(botoes).toEqual(['Fechar']);
  });

  it('cliente cadastrado pelo site deve mostrar o vendedor', async () => {
    const fixture = TestBed.createComponent(CadastroDeCliente);
    fixture.componentRef.setInput('idDaAba', 'clientes-editar-7');
    fixture.componentRef.setInput('id', 7);
    await fixture.whenStable();
    controlador.expectOne('/clientes/7/editar').flush({ ...MARIANA, vendedorNome: 'Nathan Lima' });
    await aguardar(fixture, () => elementoDe(fixture).querySelector('#cadastrado-por') !== null);

    expect(elementoDe(fixture).querySelector('#cadastrado-por')?.textContent?.trim()).toBe(
      'Cadastrado por: Nathan Lima',
    );
  });

  it('cliente cadastrado no HCorr não deve mostrar vendedor', async () => {
    const fixture = await edicao();

    expect(elementoDe(fixture).querySelector('#cadastrado-por')).toBeNull();
  });
});
