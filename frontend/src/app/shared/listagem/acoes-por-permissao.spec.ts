import { Menu, Operacao } from '../../core/permissoes/permissao';
import { acoesPorPermissao } from './acoes-por-permissao';

interface Linha {
  readonly nome: string;
}

function chavesCom(concedidas: string[]): string[] {
  return acoesPorPermissao<Linha>({
    aoAbrir: () => undefined,
    aoExcluir: () => undefined,
    menu: 'PLANOS',
    nomeDe: (linha) => linha.nome,
    pode: (menu: Menu, operacao: Operacao) => concedidas.includes(`${menu}:${operacao}`),
  }).map((acao) => acao.chave);
}

describe('acoesPorPermissao', () => {
  it('alteração deve dar a coluna Editar', () => {
    expect(chavesCom(['PLANOS:ALTERACAO', 'PLANOS:LEITURA'])).toEqual(['editar']);
  });

  it('só leitura deve dar a coluna Visualizar', () => {
    expect(chavesCom(['PLANOS:LEITURA'])).toEqual(['visualizar']);
  });

  it('exclusão deve dar a coluna Excluir', () => {
    expect(chavesCom(['PLANOS:EXCLUSAO'])).toEqual(['excluir']);
  });

  it('só inclusão não deve dar nenhuma ação na grid', () => {
    expect(chavesCom(['PLANOS:INCLUSAO'])).toEqual([]);
  });

  it('permissão de outro menu não deve valer', () => {
    expect(chavesCom(['USUARIOS:ALTERACAO', 'USUARIOS:EXCLUSAO'])).toEqual([]);
  });

  it('o rótulo deve nomear o registro', () => {
    const [visualizar] = acoesPorPermissao<Linha>({
      aoAbrir: () => undefined,
      aoExcluir: () => undefined,
      menu: 'PLANOS',
      nomeDe: (linha) => linha.nome,
      pode: (_menu, operacao) => operacao === 'LEITURA',
    });

    expect(visualizar.rotulo({ nome: 'Essencial' })).toBe('Visualizar Essencial');
  });
});
