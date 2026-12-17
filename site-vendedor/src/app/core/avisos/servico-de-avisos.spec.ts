import { TestBed } from '@angular/core/testing';

import { LIMITE_DE_AVISOS, ServicoDeAvisos } from './servico-de-avisos';

describe('ServicoDeAvisos', () => {
  let servico: ServicoDeAvisos;

  beforeEach(() => {
    servico = TestBed.inject(ServicoDeAvisos);
  });

  it('sucesso e erro devem entrar na fila com o tipo certo', () => {
    servico.sucesso('Salvo!');
    servico.erro('Falhou!');

    expect(servico.avisos().map((aviso) => [aviso.tipo, aviso.mensagem])).toEqual([
      ['sucesso', 'Salvo!'],
      ['erro', 'Falhou!'],
    ]);
  });

  it('deve empilhar até 5 e descartar o mais velho', () => {
    expect(LIMITE_DE_AVISOS).toBe(5);

    for (let numero = 1; numero <= 6; numero += 1) {
      servico.sucesso(`Aviso ${numero}!`);
    }

    expect(servico.avisos().map((aviso) => aviso.mensagem)).toEqual([
      'Aviso 2!',
      'Aviso 3!',
      'Aviso 4!',
      'Aviso 5!',
      'Aviso 6!',
    ]);
  });

  it('fechar deve tirar só o aviso pedido', () => {
    servico.sucesso('Um!');
    servico.sucesso('Dois!');
    const [primeiro] = servico.avisos();

    servico.fechar(primeiro.id);

    expect(servico.avisos().map((aviso) => aviso.mensagem)).toEqual(['Dois!']);
  });
});
