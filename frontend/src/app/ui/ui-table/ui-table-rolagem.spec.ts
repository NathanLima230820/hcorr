import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { ColunaDaTabela } from './coluna-da-tabela';
import { UiTable } from './ui-table';

interface Pessoa {
  readonly nome: string;
}

const COLUNAS: readonly ColunaDaTabela<Pessoa>[] = [
  { chave: 'nome', texto: (linha) => linha.nome, titulo: 'Nome' },
];

class ObservadorFalso {
  static ultimo: ObservadorFalso | null = null;

  readonly observados: Element[] = [];

  constructor(private readonly retorno: IntersectionObserverCallback) {
    ObservadorFalso.ultimo = this;
  }

  observe(elemento: Element): void {
    this.observados.push(elemento);
  }

  disconnect(): void {
    this.observados.length = 0;
  }

  unobserve(): void {
    this.observados.length = 0;
  }

  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }

  chegouAoFim(): void {
    const entrada = { isIntersecting: true } as IntersectionObserverEntry;
    this.retorno([entrada], this as unknown as IntersectionObserver);
  }
}

@Component({
  imports: [UiTable],
  template: `
    <hcorr-ui-table
      rotulo="Pessoas"
      [carregando]="carregando()"
      [colunas]="colunas"
      [linhas]="linhas()"
      [temMais]="temMais()"
      (carregarMais)="pedidos = pedidos + 1"
    />
  `,
})
class Hospedeiro {
  readonly carregando = signal(false);
  readonly colunas = COLUNAS;
  readonly linhas = signal<Pessoa[]>([{ nome: 'Mariana' }]);
  readonly temMais = signal(true);
  pedidos = 0;
}

describe('UiTable com rolagem infinita', () => {
  beforeEach(async () => {
    ObservadorFalso.ultimo = null;
    Object.assign(globalThis, { IntersectionObserver: ObservadorFalso });

    await TestBed.configureTestingModule({ imports: [Hospedeiro] }).compileComponents();
  });

  afterEach(() => {
    Reflect.deleteProperty(globalThis, 'IntersectionObserver');
  });

  it('deve observar a sentinela do fim da lista', async () => {
    const fixture = TestBed.createComponent(Hospedeiro);
    await fixture.whenStable();

    expect(ObservadorFalso.ultimo?.observados).toHaveLength(1);
  });

  it('chegar ao fim da rolagem deve pedir a próxima página', async () => {
    const fixture = TestBed.createComponent(Hospedeiro);
    await fixture.whenStable();

    ObservadorFalso.ultimo?.chegouAoFim();
    await fixture.whenStable();

    expect(fixture.componentInstance.pedidos).toBe(1);
  });

  it('sem mais páginas, chegar ao fim não deve pedir nada', async () => {
    const fixture = TestBed.createComponent(Hospedeiro);
    fixture.componentInstance.temMais.set(false);
    await fixture.whenStable();

    ObservadorFalso.ultimo?.chegouAoFim();
    await fixture.whenStable();

    expect(fixture.componentInstance.pedidos).toBe(0);
  });

  it('carregando em andamento deve ignorar o fim da rolagem', async () => {
    const fixture = TestBed.createComponent(Hospedeiro);
    fixture.componentInstance.carregando.set(true);
    await fixture.whenStable();

    ObservadorFalso.ultimo?.chegouAoFim();
    await fixture.whenStable();

    expect(fixture.componentInstance.pedidos).toBe(0);
  });
});
