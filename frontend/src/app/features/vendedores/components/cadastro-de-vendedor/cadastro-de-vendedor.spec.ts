import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServicoDeAvisos } from '../../../../core/avisos/servico-de-avisos';
import { interceptorDeErro } from '../../../../core/http/interceptor-de-erro';
import { Menu, Operacao } from '../../../../core/permissoes/permissao';
import { ServicoDePermissoes } from '../../../../core/permissoes/servico-de-permissoes';
import { VendedorEdicao } from '../../models/vendedor';
import { CadastroDeVendedor } from './cadastro-de-vendedor';

const BANCOS = [
  { codigo: '001', id: 1, nome: 'Banco do Brasil' },
  { codigo: '341', id: 2, nome: 'Itaú' },
];

const EXISTENTE: VendedorEdicao = {
  agencia: '1234',
  ativo: true,
  bancoId: 9,
  bancoNome: '237 - Bradesco',
  comissoes: [
    {
      operadoraId: 1,
      operadoraNome: 'Unimed Vitória',
      planoId: 10,
      planoNome: 'Regional Enf',
      tabelaComissaoId: 8,
      tabelaComissaoNome: 'Antiga',
    },
  ],
  conta: '56789-0',
  cpf: '52998224725',
  email: 'nathan@exemplo.com',
  id: 4,
  login: 'nlima',
  nome: 'Nathan Lima',
  pix: 'nathan@exemplo.com',
  telefone: '27999998888',
};

async function aguardar(
  fixture: ComponentFixture<CadastroDeVendedor>,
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

describe('CadastroDeVendedor', () => {
  let concedidas: string[];
  let controlador: HttpTestingController;
  let salvou: number;

  beforeEach(async () => {
    concedidas = ['VENDEDORES:ALTERACAO', 'VENDEDORES:INCLUSAO'];
    salvou = 0;

    await TestBed.configureTestingModule({
      imports: [CadastroDeVendedor],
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

  function elementoDe(fixture: ComponentFixture<CadastroDeVendedor>): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  function campo(fixture: ComponentFixture<CadastroDeVendedor>, id: string): HTMLInputElement {
    return elementoDe(fixture).querySelector(`#${id}`) as HTMLInputElement;
  }

  async function novo(): Promise<ComponentFixture<CadastroDeVendedor>> {
    const fixture = TestBed.createComponent(CadastroDeVendedor);
    fixture.componentRef.setInput('idDaAba', 'vendedores-cadastro');
    fixture.componentRef.setInput('aoSalvar', () => (salvou += 1));
    await fixture.whenStable();
    controlador.expectOne('/bancos/selecao').flush(BANCOS);
    await aguardar(
      fixture,
      () => elementoDe(fixture).querySelectorAll('#banco option').length === 3,
    );
    return fixture;
  }

  async function edicao(): Promise<ComponentFixture<CadastroDeVendedor>> {
    const fixture = TestBed.createComponent(CadastroDeVendedor);
    fixture.componentRef.setInput('idDaAba', 'vendedores-editar-4');
    fixture.componentRef.setInput('aoSalvar', () => (salvou += 1));
    fixture.componentRef.setInput('id', 4);
    await fixture.whenStable();
    controlador.expectOne('/bancos/selecao').flush(BANCOS);
    controlador.expectOne('/vendedores/4/editar').flush(EXISTENTE);
    await aguardar(fixture, () => elementoDe(fixture).querySelector('form') !== null);
    return fixture;
  }

  async function digitar(
    fixture: ComponentFixture<CadastroDeVendedor>,
    id: string,
    valor: string,
  ): Promise<void> {
    const alvo = campo(fixture, id);
    alvo.value = valor;
    alvo.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  async function enviar(fixture: ComponentFixture<CadastroDeVendedor>): Promise<void> {
    (elementoDe(fixture).querySelector('form') as HTMLFormElement).dispatchEvent(
      new Event('submit', { cancelable: true }),
    );
    await fixture.whenStable();
  }

  it('novo deve mostrar o login travado e a explicação da regra', async () => {
    const fixture = await novo();

    expect(campo(fixture, 'login').readOnly).toBe(true);
    expect(campo(fixture, 'login').placeholder).toBe('Gerado ao salvar');
    expect(elementoDe(fixture).textContent).toContain(
      'Primeira letra do nome mais o último sobrenome.',
    );
    expect(elementoDe(fixture).textContent).toContain('Dados de pagamento');
  });

  it('CPF e telefone devem ganhar máscara ao digitar', async () => {
    const fixture = await novo();

    await digitar(fixture, 'cpf', '52998224725');
    await digitar(fixture, 'telefone', '27999998888');

    expect(campo(fixture, 'cpf').value).toBe('529.982.247-25');
    expect(campo(fixture, 'telefone').value).toBe('(27) 99999-8888');
  });

  it('salvar novo deve mandar só dígitos, o banco escolhido e avisar com o login', async () => {
    const fixture = await novo();
    await digitar(fixture, 'nome', ' Nathan Lima ');
    await digitar(fixture, 'cpf', '52998224725');
    await digitar(fixture, 'telefone', '27999998888');
    await digitar(fixture, 'pix', 'chave-aleatoria');
    const banco = elementoDe(fixture).querySelector('#banco') as HTMLSelectElement;
    banco.value = '2';
    banco.dispatchEvent(new Event('change'));
    await fixture.whenStable();

    await enviar(fixture);

    const requisicao = controlador.expectOne('/vendedores');
    expect(requisicao.request.method).toBe('POST');
    expect(requisicao.request.body).toEqual({
      agencia: null,
      ativo: true,
      bancoId: 2,
      comissoes: [],
      conta: null,
      cpf: '52998224725',
      email: null,
      nome: 'Nathan Lima',
      pix: 'chave-aleatoria',
      telefone: '27999998888',
    });
    requisicao.flush({ ativo: true, id: 4, login: 'nlima', nome: 'Nathan Lima' });
    await aguardar(fixture, () => salvou === 1);

    expect(
      TestBed.inject(ServicoDeAvisos)
        .avisos()
        .map((aviso) => aviso.mensagem),
    ).toEqual(['Vendedor salvo com sucesso com o login nlima!']);
  });

  it('CPF incompleto deve ser criticado sem chamar a API', async () => {
    const fixture = await novo();
    await digitar(fixture, 'nome', 'Nathan Lima');
    await digitar(fixture, 'cpf', '5299');

    await enviar(fixture);

    expect(elementoDe(fixture).querySelector('[role="alert"]')?.textContent).toContain(
      'O CPF deve ter 11 dígitos!',
    );
    controlador.expectNone('/vendedores');
  });

  it('edição deve carregar os dados, o login e manter o banco inativo na lista', async () => {
    const fixture = await edicao();

    expect(elementoDe(fixture).textContent).toContain('Editar vendedor');
    expect(campo(fixture, 'login').value).toBe('nlima');
    expect(campo(fixture, 'cpf').value).toBe('529.982.247-25');
    expect(campo(fixture, 'agencia').value).toBe('1234');
    const banco = elementoDe(fixture).querySelector('#banco') as HTMLSelectElement;
    expect(banco.selectedOptions[0].textContent?.trim()).toBe('237 - Bradesco');

    await enviar(fixture);

    const requisicao = controlador.expectOne('/vendedores/4');
    expect(requisicao.request.method).toBe('PUT');
    expect(requisicao.request.body).toMatchObject({ bancoId: 9, conta: '56789-0' });
    requisicao.flush({ ativo: true, id: 4, login: 'nlima', nome: 'Nathan Lima' });
    await aguardar(fixture, () => salvou === 1);
  });

  it('só leitura deve travar os dois blocos e trocar Cancelar por Fechar', async () => {
    concedidas = ['VENDEDORES:LEITURA'];
    const fixture = await edicao();

    const elemento = elementoDe(fixture);
    expect(elemento.textContent).toContain('Visualizar vendedor');
    expect(
      [...elemento.querySelectorAll('fieldset')].every(
        (bloco) => (bloco as HTMLFieldSetElement).disabled,
      ),
    ).toBe(true);
    expect(
      [...elemento.querySelectorAll('button')].map((botao) => botao.textContent?.trim()),
    ).toEqual(['Fechar']);
  });
  async function escolher(
    fixture: ComponentFixture<CadastroDeVendedor>,
    id: string,
    valor: string,
  ): Promise<void> {
    const combo = elementoDe(fixture).querySelector(`#${id}`) as HTMLSelectElement;
    combo.value = valor;
    combo.dispatchEvent(new Event('change'));
    await fixture.whenStable();
  }

  function comissoesNaTela(fixture: ComponentFixture<CadastroDeVendedor>): string[] {
    return [
      ...elementoDe(fixture).querySelectorAll('table[aria-label="Comissões do vendedor"] tbody th'),
    ].map((th) => th.textContent?.trim() ?? '');
  }

  it('edição deve mostrar os vínculos e manter a tabela inativa no combo da linha', async () => {
    const fixture = await edicao();
    controlador.expectOne('/tabelas-comissao/selecao').flush([{ id: 7, nome: 'Padrão Unimed' }]);
    await fixture.whenStable();

    expect(comissoesNaTela(fixture)).toEqual(['Regional Enf']);
    const combo = elementoDe(fixture).querySelector('#tabela-do-plano-10') as HTMLSelectElement;
    expect(combo.selectedOptions[0].textContent?.trim()).toBe('Antiga (inativa)');
    expect([...combo.options].map((opcao) => opcao.textContent?.trim())).toEqual([
      'Padrão Unimed',
      'Antiga (inativa)',
    ]);
  });

  it('adicionar vínculo deve pedir operadora, plano e tabela e não repetir plano', async () => {
    const fixture = await edicao();
    controlador.expectOne('/operadoras/selecao').flush([{ id: 1, nome: 'Unimed Vitória' }]);
    controlador.expectOne('/tabelas-comissao/selecao').flush([{ id: 7, nome: 'Padrão Unimed' }]);
    await fixture.whenStable();

    const adicionar = [...elementoDe(fixture).querySelectorAll('button')].find(
      (botao) => botao.textContent?.trim() === 'Adicionar',
    ) as HTMLButtonElement;
    adicionar.click();
    await fixture.whenStable();
    expect(elementoDe(fixture).textContent).toContain(
      'Escolha a operadora, o plano e a tabela para adicionar!',
    );

    await escolher(fixture, 'nova-operadora', '1');
    controlador
      .expectOne((pedido) => pedido.url === '/planos/selecao')
      .flush([
        { id: 10, nome: 'Regional Enf' },
        { id: 11, nome: 'Regional Apto' },
      ]);
    await fixture.whenStable();
    await escolher(fixture, 'novo-plano', '10');
    await escolher(fixture, 'nova-tabela', '7');
    adicionar.click();
    await fixture.whenStable();
    expect(elementoDe(fixture).textContent).toContain(
      'Este plano já tem uma tabela de comissão para o vendedor!',
    );

    await escolher(fixture, 'novo-plano', '11');
    adicionar.click();
    await fixture.whenStable();
    expect(comissoesNaTela(fixture)).toEqual(['Regional Enf', 'Regional Apto']);
  });

  it('salvar deve mandar os vínculos com a tabela trocada e sem o removido', async () => {
    const fixture = await edicao();
    controlador.expectOne('/tabelas-comissao/selecao').flush([{ id: 7, nome: 'Padrão Unimed' }]);
    await fixture.whenStable();

    await escolher(fixture, 'tabela-do-plano-10', '7');
    await enviar(fixture);

    const requisicao = controlador.expectOne('/vendedores/4');
    expect(requisicao.request.body).toMatchObject({
      comissoes: [{ planoId: 10, tabelaComissaoId: 7 }],
    });
    requisicao.flush({ ativo: true, id: 4, login: 'nlima', nome: 'Nathan Lima' });
    await aguardar(fixture, () => salvou === 1);

    const outro = await edicao();
    (
      elementoDe(outro).querySelector(
        'button[aria-label="Remover o plano Regional Enf"]',
      ) as HTMLElement
    ).click();
    await outro.whenStable();
    await enviar(outro);
    expect(controlador.expectOne('/vendedores/4').request.body).toMatchObject({ comissoes: [] });
  });
});
