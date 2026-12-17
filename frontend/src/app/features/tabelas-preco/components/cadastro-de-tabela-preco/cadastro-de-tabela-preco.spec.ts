import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
  TestRequest,
} from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServicoDeAvisos } from '../../../../core/avisos/servico-de-avisos';
import { interceptorDeErro } from '../../../../core/http/interceptor-de-erro';
import { Menu, Operacao } from '../../../../core/permissoes/permissao';
import { ServicoDePermissoes } from '../../../../core/permissoes/servico-de-permissoes';
import { TabelaPrecoEdicao } from '../../models/tabela-preco';
import { CadastroDeTabelaPreco } from './cadastro-de-tabela-preco';

const OPERADORAS = [{ id: 1, nome: 'Unimed Vitória' }];

const PLANOS = [
  { acomodacao: 'APARTAMENTO', ativo: true, codigoAns: '485101203', id: 11, nome: 'Regional Apto' },
  { acomodacao: 'ENFERMARIA', ativo: true, codigoAns: '485100205', id: 10, nome: 'Regional Enf' },
];

const EXISTENTE: TabelaPrecoEdicao = {
  ativo: true,
  faixas: [
    { idadeFinal: 43, idadeInicial: 0, valores: [{ planoId: 10, valor: 281.81 }] },
    { idadeFinal: 58, idadeInicial: 44, valores: [{ planoId: 10, valor: 687.65 }] },
    { idadeFinal: null, idadeInicial: 59, valores: [{ planoId: 10, valor: 1677.89 }] },
  ],
  id: 5,
  nome: 'Compulsório',
  operadoraId: 1,
  operadoraNome: 'Unimed Vitória',
  planos: [
    { acomodacao: 'ENFERMARIA', ativo: true, codigoAns: '485100205', id: 10, nome: 'Regional Enf' },
  ],
  vigenciaFim: null,
  vigenciaInicio: '2027-01-01',
};

async function aguardar(
  fixture: ComponentFixture<CadastroDeTabelaPreco>,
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

describe('CadastroDeTabelaPreco', () => {
  let concedidas: string[];
  let controlador: HttpTestingController;
  let salvou: number;

  beforeEach(async () => {
    concedidas = ['TABELAS_PRECO:ALTERACAO', 'TABELAS_PRECO:INCLUSAO'];
    salvou = 0;

    await TestBed.configureTestingModule({
      imports: [CadastroDeTabelaPreco],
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

  function elementoDe(fixture: ComponentFixture<CadastroDeTabelaPreco>): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  function campo(fixture: ComponentFixture<CadastroDeTabelaPreco>, id: string): HTMLInputElement {
    return elementoDe(fixture).querySelector(`#${id}`) as HTMLInputElement;
  }

  function faixasNaTela(fixture: ComponentFixture<CadastroDeTabelaPreco>): string[] {
    return [...elementoDe(fixture).querySelectorAll('tbody th')].map((th) =>
      (th.textContent ?? '').replace(/\s+/g, ' ').trim(),
    );
  }

  function planos(): TestRequest {
    return controlador.expectOne((pedido) => pedido.url === '/tabelas-preco/planos');
  }

  async function novo(): Promise<ComponentFixture<CadastroDeTabelaPreco>> {
    const fixture = TestBed.createComponent(CadastroDeTabelaPreco);
    fixture.componentRef.setInput('idDaAba', 'tabelas-preco-cadastro');
    fixture.componentRef.setInput('aoSalvar', () => (salvou += 1));
    await fixture.whenStable();
    controlador.expectOne('/operadoras/selecao').flush(OPERADORAS);
    await aguardar(fixture, () => elementoDe(fixture).querySelector('form') !== null);
    return fixture;
  }

  async function edicao(): Promise<ComponentFixture<CadastroDeTabelaPreco>> {
    const fixture = TestBed.createComponent(CadastroDeTabelaPreco);
    fixture.componentRef.setInput('idDaAba', 'tabelas-preco-editar-5');
    fixture.componentRef.setInput('aoSalvar', () => (salvou += 1));
    fixture.componentRef.setInput('id', 5);
    await fixture.whenStable();
    controlador.expectOne('/operadoras/selecao').flush(OPERADORAS);
    controlador.expectOne('/tabelas-preco/5/editar').flush(EXISTENTE);
    await fixture.whenStable();
    planos().flush(PLANOS);
    await aguardar(fixture, () => elementoDe(fixture).querySelector('form') !== null);
    return fixture;
  }

  async function digitar(
    fixture: ComponentFixture<CadastroDeTabelaPreco>,
    id: string,
    valor: string,
  ): Promise<void> {
    const alvo = campo(fixture, id);
    alvo.value = valor;
    alvo.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  async function escolherOperadora(
    fixture: ComponentFixture<CadastroDeTabelaPreco>,
  ): Promise<void> {
    const combo = elementoDe(fixture).querySelector('#operadora') as HTMLSelectElement;
    combo.value = '1';
    combo.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    planos().flush(PLANOS);
    await fixture.whenStable();
  }

  async function enviar(fixture: ComponentFixture<CadastroDeTabelaPreco>): Promise<void> {
    (elementoDe(fixture).querySelector('form') as HTMLFormElement).dispatchEvent(
      new Event('submit', { cancelable: true }),
    );
    await fixture.whenStable();
  }

  function alerta(fixture: ComponentFixture<CadastroDeTabelaPreco>): string {
    return elementoDe(fixture).querySelector('[role="alert"]')?.textContent ?? '';
  }

  it('nova deve nascer com as 10 faixas da ANS e a última aberta', async () => {
    const fixture = await novo();

    expect(faixasNaTela(fixture)).toEqual([
      '0 a anos',
      '19 a anos',
      '24 a anos',
      '29 a anos',
      '34 a anos',
      '39 a anos',
      '44 a anos',
      '49 a anos',
      '54 a anos',
      '59 anos ou mais',
    ]);
    expect(campo(fixture, 'idade-final-1').value).toBe('18');
    expect(campo(fixture, 'idade-final-9').value).toBe('58');
    expect(campo(fixture, 'idade-final-10')).toBeNull();
    expect(elementoDe(fixture).textContent).toContain('Selecione a operadora para ver os planos.');
  });

  it('marcar planos deve criar as colunas de valor com nome acessível', async () => {
    const fixture = await novo();
    await escolherOperadora(fixture);

    campo(fixture, 'plano-10').click();
    await fixture.whenStable();

    const cabecalhos = [...elementoDe(fixture).querySelectorAll('thead th')].map((th) =>
      (th.textContent ?? '').replace(/\s+/g, ' ').trim(),
    );
    expect(cabecalhos).toEqual(['Faixa etária', 'Regional Enf Enfermaria · 485100205', 'Remover']);
    expect(campo(fixture, 'valor-1-10').getAttribute('aria-label')).toBe(
      'Valor de Regional Enf na faixa 0 a 18 anos',
    );
  });

  it('o valor deve ganhar máscara de moeda ao digitar', async () => {
    const fixture = await novo();
    await escolherOperadora(fixture);
    campo(fixture, 'plano-10').click();
    await fixture.whenStable();

    await digitar(fixture, 'valor-1-10', '28181');

    expect(campo(fixture, 'valor-1-10').value).toBe('281,81');
  });

  it('mudar a idade final deve mover o início da faixa seguinte', async () => {
    const fixture = await novo();

    await digitar(fixture, 'idade-final-1', '20');

    expect(faixasNaTela(fixture)[1]).toBe('21 a anos');
  });

  it('remover e adicionar faixas devem manter a última aberta', async () => {
    const fixture = await novo();

    (
      elementoDe(fixture).querySelector(
        'button[aria-label="Remover faixa 59 anos ou mais"]',
      ) as HTMLButtonElement
    ).click();
    await fixture.whenStable();

    expect(faixasNaTela(fixture)).toHaveLength(9);
    expect(faixasNaTela(fixture)[8]).toBe('54 anos ou mais');

    const adicionar = [...elementoDe(fixture).querySelectorAll('button')].find(
      (botao) => botao.textContent?.trim() === 'Adicionar faixa',
    ) as HTMLButtonElement;
    adicionar.click();
    await fixture.whenStable();

    expect(faixasNaTela(fixture)).toHaveLength(10);
    expect(campo(fixture, 'idade-final-9').value).toBe('58');
    expect(faixasNaTela(fixture)[9]).toBe('59 anos ou mais');
  });

  it('salvar sem plano ou com valor faltando deve criticar', async () => {
    const fixture = await novo();
    await digitar(fixture, 'nome', 'Compulsório');
    await digitar(fixture, 'vigencia-inicio', '2027-01-01');
    await escolherOperadora(fixture);

    await enviar(fixture);
    expect(alerta(fixture)).toContain('Selecione ao menos um plano!');

    campo(fixture, 'plano-10').click();
    await fixture.whenStable();
    await enviar(fixture);
    expect(alerta(fixture)).toContain('Informe o valor de todos os planos em todas as faixas!');
    controlador.expectNone((pedido) => pedido.method === 'POST');
  });

  it('salvar completo deve mandar as faixas contíguas e os valores em número', async () => {
    const fixture = await novo();
    await digitar(fixture, 'nome', ' Compulsório ');
    await digitar(fixture, 'vigencia-inicio', '2027-01-01');
    await escolherOperadora(fixture);
    campo(fixture, 'plano-10').click();
    await fixture.whenStable();
    for (let numero = 1; numero <= 10; numero += 1) {
      await digitar(fixture, `valor-${numero}-10`, String(10000 + numero));
    }

    await enviar(fixture);

    const requisicao = controlador.expectOne(
      (pedido) => pedido.url === '/tabelas-preco' && pedido.method === 'POST',
    );
    const corpo = requisicao.request.body as {
      faixas: { idadeFinal: number | null; idadeInicial: number; valores: unknown[] }[];
    };
    expect(requisicao.request.body).toMatchObject({
      nome: 'Compulsório',
      operadoraId: 1,
      planoIds: [10],
      vigenciaFim: null,
      vigenciaInicio: '2027-01-01',
    });
    expect(corpo.faixas[0]).toEqual({
      idadeFinal: 18,
      idadeInicial: 0,
      valores: [{ planoId: 10, valor: 100.01 }],
    });
    expect(corpo.faixas[9]).toMatchObject({ idadeFinal: null, idadeInicial: 59 });
    requisicao.flush({ ativo: true, id: 5, nome: 'Compulsório', operadoraId: 1 });
    await aguardar(fixture, () => salvou === 1);

    expect(
      TestBed.inject(ServicoDeAvisos)
        .avisos()
        .map((aviso) => aviso.mensagem),
    ).toEqual(['Tabela de preço salva com sucesso!']);
  });

  it('edição deve carregar as faixas e os valores salvos e travar a operadora', async () => {
    const fixture = await edicao();

    expect(elementoDe(fixture).textContent).toContain('Editar tabela de preço');
    expect(faixasNaTela(fixture)).toEqual(['0 a anos', '44 a anos', '59 anos ou mais']);
    expect(campo(fixture, 'idade-final-1').value).toBe('43');
    expect(campo(fixture, 'valor-3-10').value).toBe('1.677,89');
    expect((elementoDe(fixture).querySelector('#operadora') as HTMLSelectElement).disabled).toBe(
      true,
    );
    expect(campo(fixture, 'plano-10').checked).toBe(true);
    expect(campo(fixture, 'plano-11').checked).toBe(false);

    await enviar(fixture);

    const requisicao = controlador.expectOne('/tabelas-preco/5');
    expect(requisicao.request.method).toBe('PUT');
    expect(requisicao.request.body).toMatchObject({ planoIds: [10] });
    requisicao.flush({ ativo: true, id: 5, nome: 'Compulsório', operadoraId: 1 });
    await aguardar(fixture, () => salvou === 1);
  });

  it('só leitura deve abrir travado e com Fechar', async () => {
    concedidas = ['TABELAS_PRECO:LEITURA'];
    const fixture = await edicao();

    const elemento = elementoDe(fixture);
    expect(elemento.textContent).toContain('Visualizar tabela de preço');
    expect((elemento.querySelector('form > fieldset') as HTMLFieldSetElement).disabled).toBe(true);
    const fechar = [...elemento.querySelectorAll('button')].filter(
      (botao) => botao.textContent?.trim() === 'Salvar',
    );
    expect(fechar).toHaveLength(0);
    expect(elemento.textContent).toContain('Fechar');
  });
});
