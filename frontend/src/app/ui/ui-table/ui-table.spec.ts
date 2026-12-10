import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { AcaoDaTabela, ColunaDaTabela } from './coluna-da-tabela';
import { UiTable } from './ui-table';

interface Pessoa {
  readonly ativo: boolean;
  readonly nome: string;
}

const COLUNAS: readonly ColunaDaTabela<Pessoa>[] = [
  { chave: 'nome', texto: (linha) => linha.nome, titulo: 'Nome' },
  {
    alinhamento: 'centro',
    chave: 'ativo',
    icone: (linha) =>
      linha.ativo ? { nome: 'sim', tom: 'sucesso' } : { nome: 'nao', tom: 'perigo' },
    texto: (linha) => (linha.ativo ? 'Sim' : 'Não'),
    titulo: 'Ativo',
  },
];

@Component({
  imports: [UiTable],
  template: `
    <hcorr-ui-table
      rotulo="Pessoas"
      [acoes]="acoes"
      [carregando]="carregando()"
      [colunas]="colunas"
      [linhas]="linhas()"
      [temMais]="temMais()"
      [total]="total()"
      (carregarMais)="pedidos = pedidos + 1"
    />
  `,
})
class Hospedeiro {
  readonly carregando = signal(false);
  readonly colunas = COLUNAS;
  readonly linhas = signal<Pessoa[]>([]);
  readonly temMais = signal(false);
  readonly total = signal<number | null>(null);
  editados: string[] = [];
  excluidos: string[] = [];
  pedidos = 0;

  readonly acoes: readonly AcaoDaTabela<Pessoa>[] = [
    {
      aoAcionar: (linha) => this.editados.push(linha.nome),
      chave: 'editar',
      dica: 'Editar',
      icone: 'editar',
      rotulo: (linha) => `Editar ${linha.nome}`,
      titulo: 'Editar',
    },
    {
      aoAcionar: (linha) => this.excluidos.push(linha.nome),
      chave: 'excluir',
      dica: 'Excluir',
      icone: 'excluir',
      rotulo: (linha) => `Excluir ${linha.nome}`,
      titulo: 'Excluir',
      tom: 'perigo',
    },
  ];
}

describe('UiTable', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Hospedeiro] }).compileComponents();
  });

  it('cada ação deve ser uma coluna com cabeçalho próprio', async () => {
    const fixture = TestBed.createComponent(Hospedeiro);
    await fixture.whenStable();

    const elemento = fixture.nativeElement as HTMLElement;
    expect([...elemento.querySelectorAll('th')].map((th) => th.textContent?.trim())).toEqual([
      'Editar',
      'Excluir',
      'Nome',
      'Ativo',
    ]);
    expect(
      [...elemento.querySelectorAll('th')].every((th) => th.getAttribute('scope') === 'col'),
    ).toBe(true);
    expect(elemento.querySelector('table')?.getAttribute('aria-label')).toBe('Pessoas');
  });

  it('sem linhas deve avisar que não há registros', async () => {
    const fixture = TestBed.createComponent(Hospedeiro);
    await fixture.whenStable();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      'Nenhum registro encontrado!',
    );
  });

  it('botão de ação deve ser só ícone, com aria-label do registro e title do verbo', async () => {
    const fixture = TestBed.createComponent(Hospedeiro);
    fixture.componentInstance.linhas.set([{ ativo: true, nome: 'Mariana' }]);
    await fixture.whenStable();

    const elemento = fixture.nativeElement as HTMLElement;
    const editar = elemento.querySelector(
      'button[aria-label="Editar Mariana"]',
    ) as HTMLButtonElement;
    expect(editar).toBeTruthy();
    expect(editar.getAttribute('title')).toBe('Editar');
    expect(editar.textContent?.trim()).toBe('');
    expect(editar.querySelector('svg')).toBeTruthy();
    expect(elemento.querySelector('button[aria-label="Excluir Mariana"]')).toBeTruthy();
  });

  it('clicar na ação deve chamar o acionador com a linha', async () => {
    const fixture = TestBed.createComponent(Hospedeiro);
    fixture.componentInstance.linhas.set([
      { ativo: true, nome: 'Mariana' },
      { ativo: false, nome: 'Nathan' },
    ]);
    await fixture.whenStable();

    const elemento = fixture.nativeElement as HTMLElement;
    (elemento.querySelector('button[aria-label="Editar Nathan"]') as HTMLButtonElement).click();
    (elemento.querySelector('button[aria-label="Excluir Mariana"]') as HTMLButtonElement).click();
    await fixture.whenStable();

    expect(fixture.componentInstance.editados).toEqual(['Nathan']);
    expect(fixture.componentInstance.excluidos).toEqual(['Mariana']);
  });

  it('coluna de booleano deve sair como ícone com nome acessível', async () => {
    const fixture = TestBed.createComponent(Hospedeiro);
    fixture.componentInstance.linhas.set([
      { ativo: true, nome: 'Mariana' },
      { ativo: false, nome: 'Nathan' },
    ]);
    await fixture.whenStable();

    const elemento = fixture.nativeElement as HTMLElement;
    const sim = elemento.querySelector('[role="img"][aria-label="Sim"]');
    const nao = elemento.querySelector('[role="img"][aria-label="Não"]');
    expect(sim).toBeTruthy();
    expect(nao).toBeTruthy();
    expect(sim?.querySelector('svg')).toBeTruthy();
    expect(elemento.querySelector('tbody')?.textContent).not.toContain('Sim');
  });

  it('coluna de texto deve continuar como texto', async () => {
    const fixture = TestBed.createComponent(Hospedeiro);
    fixture.componentInstance.linhas.set([{ ativo: true, nome: 'Mariana' }]);
    await fixture.whenStable();

    expect((fixture.nativeElement as HTMLElement).querySelector('tbody')?.textContent).toContain(
      'Mariana',
    );
  });

  it('deve mostrar quantos registros de quantos foram carregados', async () => {
    const fixture = TestBed.createComponent(Hospedeiro);
    fixture.componentInstance.linhas.set([{ ativo: true, nome: 'Mariana' }]);
    fixture.componentInstance.total.set(1432);
    await fixture.whenStable();

    expect(
      (fixture.nativeElement as HTMLElement).querySelector('[role="status"]')?.textContent,
    ).toContain('1 de 1432');
  });

  it('o contador e o Carregar mais devem ficar dentro do bloco branco, numa barra no fim', async () => {
    const fixture = TestBed.createComponent(Hospedeiro);
    fixture.componentInstance.temMais.set(true);
    await fixture.whenStable();

    const elemento = fixture.nativeElement as HTMLElement;
    const bloco = elemento.querySelector('hcorr-ui-table > div') as HTMLElement;
    const rodape = bloco.lastElementChild as HTMLElement;

    expect(bloco.className).toContain('rounded-lg');
    expect(bloco.className).toContain('bg-superficie');
    expect(bloco.className).toContain('shadow-sm');
    expect(rodape.className).toContain('border-t');
    expect(rodape.querySelector('[role="status"]')).toBeTruthy();
    expect(rodape.textContent).toContain('Carregar mais');
    expect(bloco.contains(elemento.querySelector('table'))).toBe(true);
  });

  it('o host deve ocupar a altura toda, para a grid descer até o fim da área', async () => {
    const fixture = TestBed.createComponent(Hospedeiro);
    await fixture.whenStable();

    const host = (fixture.nativeElement as HTMLElement).querySelector(
      'hcorr-ui-table',
    ) as HTMLElement;
    expect(host.className).toContain('block');
    expect(host.className).toContain('h-full');
  });

  it('o botão Carregar mais só aparece quando há mais páginas', async () => {
    const fixture = TestBed.createComponent(Hospedeiro);
    await fixture.whenStable();

    const elemento = fixture.nativeElement as HTMLElement;
    expect(botaoDeCarregar(elemento)).toBeUndefined();

    fixture.componentInstance.temMais.set(true);
    await fixture.whenStable();

    expect(botaoDeCarregar(elemento)).toBeTruthy();
  });

  it('Carregar mais deve pedir a próxima página', async () => {
    const fixture = TestBed.createComponent(Hospedeiro);
    fixture.componentInstance.temMais.set(true);
    await fixture.whenStable();

    botaoDeCarregar(fixture.nativeElement as HTMLElement)?.click();
    await fixture.whenStable();

    expect(fixture.componentInstance.pedidos).toBe(1);
  });

  it('não deve pedir nova página enquanto a anterior está carregando', async () => {
    const fixture = TestBed.createComponent(Hospedeiro);
    fixture.componentInstance.temMais.set(true);
    fixture.componentInstance.carregando.set(true);
    await fixture.whenStable();

    const botao = botaoDeCarregar(fixture.nativeElement as HTMLElement);
    expect(botao?.disabled).toBe(true);

    botao?.click();
    await fixture.whenStable();

    expect(fixture.componentInstance.pedidos).toBe(0);
  });

  it('carregando com linhas já na tela deve avisar que busca mais', async () => {
    const fixture = TestBed.createComponent(Hospedeiro);
    fixture.componentInstance.linhas.set([{ ativo: true, nome: 'Mariana' }]);
    fixture.componentInstance.carregando.set(true);
    await fixture.whenStable();

    expect(
      (fixture.nativeElement as HTMLElement).querySelector('[role="status"]')?.textContent,
    ).toContain('Carregando mais registros...');
  });

  function botaoDeCarregar(elemento: HTMLElement): HTMLButtonElement | undefined {
    return [...elemento.querySelectorAll('button')].find((botao) =>
      botao.textContent?.includes('Carregar mais'),
    ) as HTMLButtonElement | undefined;
  }
});
