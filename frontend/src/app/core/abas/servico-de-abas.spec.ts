import { Component } from '@angular/core';

import { DefinicaoDeAba } from './aba';
import { ServicoDeAbas } from './servico-de-abas';

@Component({ template: '' })
class ComponenteFalso {}

function definicao(id: string, titulo: string, fixa = false): DefinicaoDeAba {
  return { carregar: () => Promise.resolve(ComponenteFalso), fixa, id, titulo };
}

describe('ServicoDeAbas', () => {
  let servicoDeAbas: ServicoDeAbas;

  beforeEach(() => {
    servicoDeAbas = new ServicoDeAbas();
  });

  it('deve abrir uma aba e deixá-la ativa', async () => {
    await servicoDeAbas.abrir(definicao('clientes', 'Clientes'));

    expect(servicoDeAbas.abas().length).toBe(1);
    expect(servicoDeAbas.abaAtiva()?.titulo).toBe('Clientes');
  });

  it('não deve duplicar aba já aberta, apenas ativá-la', async () => {
    await servicoDeAbas.abrir(definicao('clientes', 'Clientes'));
    await servicoDeAbas.abrir(definicao('apolices', 'Apólices'));
    await servicoDeAbas.abrir(definicao('clientes', 'Clientes'));

    expect(servicoDeAbas.abas().length).toBe(2);
    expect(servicoDeAbas.idAtivo()).toBe('clientes');
  });

  it('não deve duplicar aba em dois cliques antes do carregamento terminar', async () => {
    const clientes = definicao('clientes', 'Clientes');

    await Promise.all([servicoDeAbas.abrir(clientes), servicoDeAbas.abrir(clientes)]);

    expect(servicoDeAbas.abas().length).toBe(1);
    expect(servicoDeAbas.idAtivo()).toBe('clientes');
  });

  it('ao fechar a aba ativa deve ativar a vizinha', async () => {
    await servicoDeAbas.abrir(definicao('clientes', 'Clientes'));
    await servicoDeAbas.abrir(definicao('apolices', 'Apólices'));
    await servicoDeAbas.abrir(definicao('comissoes', 'Comissões'));
    servicoDeAbas.ativar('apolices');

    servicoDeAbas.fechar('apolices');

    expect(servicoDeAbas.abas().map((aba) => aba.id)).toEqual(['clientes', 'comissoes']);
    expect(servicoDeAbas.idAtivo()).toBe('comissoes');
  });

  it('ao fechar a última aba não deve sobrar aba ativa', async () => {
    await servicoDeAbas.abrir(definicao('clientes', 'Clientes'));

    servicoDeAbas.fechar('clientes');

    expect(servicoDeAbas.abas()).toEqual([]);
    expect(servicoDeAbas.idAtivo()).toBeNull();
  });

  it('fecharTodas deve descartar tudo', async () => {
    await servicoDeAbas.abrir(definicao('clientes', 'Clientes'));
    await servicoDeAbas.abrir(definicao('apolices', 'Apólices'));

    servicoDeAbas.fecharTodas();

    expect(servicoDeAbas.abas()).toEqual([]);
    expect(servicoDeAbas.idAtivo()).toBeNull();
  });

  it('deve abrir com id, título e dados próprios', async () => {
    const edicao = definicao('usuarios-editar', 'Usuário');

    await servicoDeAbas.abrir(edicao, {
      dados: { id: 7 },
      id: 'usuarios-editar-7',
      titulo: 'Mariana Souza',
    });

    const aba = servicoDeAbas.abaAtiva();
    expect(aba?.id).toBe('usuarios-editar-7');
    expect(aba?.titulo).toBe('Mariana Souza');
    expect(aba?.dados).toEqual({ id: 7 });
  });

  it('dois registros diferentes devem abrir duas abas da mesma definição', async () => {
    const edicao = definicao('usuarios-editar', 'Usuário');

    await servicoDeAbas.abrir(edicao, {
      dados: { id: 7 },
      id: 'usuarios-editar-7',
      titulo: 'Sete',
    });
    await servicoDeAbas.abrir(edicao, {
      dados: { id: 9 },
      id: 'usuarios-editar-9',
      titulo: 'Nove',
    });

    expect(servicoDeAbas.abas().map((aba) => aba.id)).toEqual([
      'usuarios-editar-7',
      'usuarios-editar-9',
    ]);
    expect(servicoDeAbas.idAtivo()).toBe('usuarios-editar-9');
  });

  it('aba fixa não deve fechar', async () => {
    await servicoDeAbas.abrir(definicao('inicio', 'Início', true));
    await servicoDeAbas.abrir(definicao('clientes', 'Clientes'));

    servicoDeAbas.fechar('inicio');

    expect(servicoDeAbas.abas().map((aba) => aba.id)).toEqual(['inicio', 'clientes']);
    expect(servicoDeAbas.abas()[0].fixa).toBe(true);
  });

  it('fechar a última aba comum deve voltar para a fixa', async () => {
    await servicoDeAbas.abrir(definicao('inicio', 'Início', true));
    await servicoDeAbas.abrir(definicao('clientes', 'Clientes'));

    servicoDeAbas.fechar('clientes');

    expect(servicoDeAbas.idAtivo()).toBe('inicio');
  });

  it('aba fixa deve entrar sempre antes das comuns', async () => {
    await servicoDeAbas.abrir(definicao('clientes', 'Clientes'));
    await servicoDeAbas.abrir(definicao('inicio', 'Início', true));

    expect(servicoDeAbas.abas().map((aba) => aba.id)).toEqual(['inicio', 'clientes']);
  });

  it('fecharTodas deve descartar também a fixa, para o logout', async () => {
    await servicoDeAbas.abrir(definicao('inicio', 'Início', true));

    servicoDeAbas.fecharTodas();

    expect(servicoDeAbas.abas()).toEqual([]);
  });

  it('abrir o mesmo registro duas vezes deve reaproveitar a aba', async () => {
    const edicao = definicao('usuarios-editar', 'Usuário');

    await servicoDeAbas.abrir(edicao, {
      dados: { id: 7 },
      id: 'usuarios-editar-7',
      titulo: 'Sete',
    });
    await servicoDeAbas.abrir(edicao, {
      dados: { id: 7 },
      id: 'usuarios-editar-7',
      titulo: 'Sete',
    });

    expect(servicoDeAbas.abas().length).toBe(1);
  });
});
