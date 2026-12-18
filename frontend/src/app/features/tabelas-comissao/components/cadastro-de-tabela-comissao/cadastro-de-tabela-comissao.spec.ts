import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServicoDeAvisos } from '../../../../core/avisos/servico-de-avisos';
import { interceptorDeErro } from '../../../../core/http/interceptor-de-erro';
import { Menu, Operacao } from '../../../../core/permissoes/permissao';
import { ServicoDePermissoes } from '../../../../core/permissoes/servico-de-permissoes';
import { TabelaComissaoEdicao } from '../../models/tabela-comissao';
import { CadastroDeTabelaComissao } from './cadastro-de-tabela-comissao';

const EXISTENTE: TabelaComissaoEdicao = {
  ativo: true,
  id: 5,
  nome: 'Padrão Unimed',
  parcelas: [
    { numero: 1, percentualCorretora: 200, percentualVendedor: 100, vitalicio: false },
    { numero: 2, percentualCorretora: 100, percentualVendedor: 50, vitalicio: false },
    { numero: null, percentualCorretora: 2, percentualVendedor: 10, vitalicio: true },
  ],
  vigenciaFim: null,
  vigenciaInicio: '2027-01-01',
};

async function aguardar(
  fixture: ComponentFixture<CadastroDeTabelaComissao>,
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

describe('CadastroDeTabelaComissao', () => {
  let concedidas: string[];
  let controlador: HttpTestingController;
  let salvou: number;

  beforeEach(async () => {
    concedidas = ['TABELAS_COMISSAO:ALTERACAO', 'TABELAS_COMISSAO:INCLUSAO'];
    salvou = 0;

    await TestBed.configureTestingModule({
      imports: [CadastroDeTabelaComissao],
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

  function elementoDe(fixture: ComponentFixture<CadastroDeTabelaComissao>): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  function campo(
    fixture: ComponentFixture<CadastroDeTabelaComissao>,
    id: string,
  ): HTMLInputElement {
    return elementoDe(fixture).querySelector(`#${id}`) as HTMLInputElement;
  }

  function linhasNaTela(fixture: ComponentFixture<CadastroDeTabelaComissao>): string[] {
    return [...elementoDe(fixture).querySelectorAll('tbody th')].map(
      (th) => th.textContent?.trim() ?? '',
    );
  }

  async function novo(): Promise<ComponentFixture<CadastroDeTabelaComissao>> {
    const fixture = TestBed.createComponent(CadastroDeTabelaComissao);
    fixture.componentRef.setInput('idDaAba', 'tabelas-comissao-cadastro');
    fixture.componentRef.setInput('aoSalvar', () => (salvou += 1));
    await fixture.whenStable();
    return fixture;
  }

  async function edicao(): Promise<ComponentFixture<CadastroDeTabelaComissao>> {
    const fixture = TestBed.createComponent(CadastroDeTabelaComissao);
    fixture.componentRef.setInput('idDaAba', 'tabelas-comissao-editar-5');
    fixture.componentRef.setInput('aoSalvar', () => (salvou += 1));
    fixture.componentRef.setInput('id', 5);
    await fixture.whenStable();
    controlador.expectOne('/tabelas-comissao/5/editar').flush(EXISTENTE);
    await aguardar(fixture, () => elementoDe(fixture).querySelector('form') !== null);
    return fixture;
  }

  async function digitar(
    fixture: ComponentFixture<CadastroDeTabelaComissao>,
    id: string,
    valor: string,
  ): Promise<void> {
    const alvo = campo(fixture, id);
    alvo.value = valor;
    alvo.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  async function enviar(fixture: ComponentFixture<CadastroDeTabelaComissao>): Promise<void> {
    (elementoDe(fixture).querySelector('form') as HTMLFormElement).dispatchEvent(
      new Event('submit', { cancelable: true }),
    );
    await fixture.whenStable();
  }

  function botao(fixture: ComponentFixture<CadastroDeTabelaComissao>, texto: string) {
    return [...elementoDe(fixture).querySelectorAll('button')].find(
      (item) => item.textContent?.trim() === texto,
    ) as HTMLButtonElement;
  }

  it('nova deve nascer com 1ª parcela, 2ª parcela e Vitalício', async () => {
    const fixture = await novo();

    expect(linhasNaTela(fixture)).toEqual(['1ª parcela', '2ª parcela', 'Vitalício']);
    expect(elementoDe(fixture).querySelector('button[aria-label="Remover Vitalício"]')).toBeNull();
    expect(campo(fixture, 'corretora-0').getAttribute('aria-label')).toBe(
      'Percentual da corretora em 1ª parcela',
    );
  });

  it('adicionar parcela deve entrar antes do Vitalício e remover deve renumerar', async () => {
    const fixture = await novo();

    botao(fixture, 'Adicionar parcela').click();
    await fixture.whenStable();
    expect(linhasNaTela(fixture)).toEqual(['1ª parcela', '2ª parcela', '3ª parcela', 'Vitalício']);

    (
      elementoDe(fixture).querySelector('button[aria-label="Remover 1ª parcela"]') as HTMLElement
    ).click();
    await fixture.whenStable();
    expect(linhasNaTela(fixture)).toEqual(['1ª parcela', '2ª parcela', 'Vitalício']);
  });

  it('o percentual deve ganhar máscara ao digitar', async () => {
    const fixture = await novo();

    await digitar(fixture, 'corretora-0', '20000');

    expect(campo(fixture, 'corretora-0').value).toBe('200,00');
  });

  it('salvar sem percentual ou acima do limite deve criticar', async () => {
    const fixture = await novo();
    await digitar(fixture, 'nome', 'Padrão');
    await digitar(fixture, 'vigencia-inicio', '2027-01-01');

    await enviar(fixture);
    expect(elementoDe(fixture).querySelector('[role="alert"]')?.textContent).toContain(
      'Informe os dois percentuais da linha 1ª parcela!',
    );

    for (const indice of [0, 1, 2]) {
      await digitar(fixture, `corretora-${indice}`, '10000');
      await digitar(fixture, `vendedor-${indice}`, '10001');
    }
    await enviar(fixture);
    expect(elementoDe(fixture).querySelector('[role="alert"]')?.textContent).toContain(
      'O percentual do vendedor em 1ª parcela deve ser até 100%!',
    );
    controlador.expectNone('/tabelas-comissao');
  });

  it('salvar nova deve mandar as parcelas em número e avisar', async () => {
    const fixture = await novo();
    await digitar(fixture, 'nome', ' Padrão Unimed ');
    await digitar(fixture, 'vigencia-inicio', '2027-01-01');
    const valores = [
      ['20000', '10000'],
      ['10000', '5000'],
      ['200', '1000'],
    ];
    for (const [indice, [corretora, vendedor]] of valores.entries()) {
      await digitar(fixture, `corretora-${indice}`, corretora);
      await digitar(fixture, `vendedor-${indice}`, vendedor);
    }

    await enviar(fixture);

    const requisicao = controlador.expectOne('/tabelas-comissao');
    expect(requisicao.request.method).toBe('POST');
    expect(requisicao.request.body).toEqual({
      ativo: true,
      nome: 'Padrão Unimed',
      parcelas: [
        { percentualCorretora: 200, percentualVendedor: 100 },
        { percentualCorretora: 100, percentualVendedor: 50 },
        { percentualCorretora: 2, percentualVendedor: 10 },
      ],
      vigenciaFim: null,
      vigenciaInicio: '2027-01-01',
    });
    requisicao.flush({ ativo: true, id: 5, nome: 'Padrão Unimed' });
    await aguardar(fixture, () => salvou === 1);

    expect(
      TestBed.inject(ServicoDeAvisos)
        .avisos()
        .map((aviso) => aviso.mensagem),
    ).toEqual(['Tabela de comissão salva com sucesso!']);
  });

  it('edição deve carregar os percentuais e salvar com PUT', async () => {
    const fixture = await edicao();

    expect(elementoDe(fixture).textContent).toContain('Editar tabela de comissão');
    expect(campo(fixture, 'corretora-0').value).toBe('200,00');
    expect(campo(fixture, 'vendedor-2').value).toBe('10,00');

    await enviar(fixture);

    const requisicao = controlador.expectOne('/tabelas-comissao/5');
    expect(requisicao.request.method).toBe('PUT');
    requisicao.flush({ ativo: true, id: 5, nome: 'Padrão Unimed' });
    await aguardar(fixture, () => salvou === 1);
  });

  it('só leitura deve abrir travado e com Fechar', async () => {
    concedidas = ['TABELAS_COMISSAO:LEITURA'];
    const fixture = await edicao();

    expect(elementoDe(fixture).textContent).toContain('Visualizar tabela de comissão');
    expect((elementoDe(fixture).querySelector('fieldset') as HTMLFieldSetElement).disabled).toBe(
      true,
    );
    expect(botao(fixture, 'Salvar')).toBeUndefined();
  });
});
