import { Menu, Operacao } from '../../core/permissoes/permissao';
import { AcaoDaTabela } from '../../ui/ui-table/coluna-da-tabela';

export interface OpcoesDasAcoes<T> {
  readonly aoAbrir: (linha: T) => void;
  readonly aoExcluir: (linha: T) => void;
  readonly menu: Menu;
  readonly nomeDe: (linha: T) => string;
  readonly pode: (menu: Menu, operacao: Operacao) => boolean;
}

export function acoesPorPermissao<T>(opcoes: OpcoesDasAcoes<T>): AcaoDaTabela<T>[] {
  const acoes: AcaoDaTabela<T>[] = [];

  if (opcoes.pode(opcoes.menu, 'ALTERACAO')) {
    acoes.push({
      aoAcionar: opcoes.aoAbrir,
      chave: 'editar',
      dica: 'Editar',
      icone: 'editar',
      rotulo: (linha) => `Editar ${opcoes.nomeDe(linha)}`,
      titulo: 'Editar',
      tom: 'primario',
    });
  } else if (opcoes.pode(opcoes.menu, 'LEITURA')) {
    acoes.push({
      aoAcionar: opcoes.aoAbrir,
      chave: 'visualizar',
      dica: 'Visualizar',
      icone: 'visualizar',
      rotulo: (linha) => `Visualizar ${opcoes.nomeDe(linha)}`,
      titulo: 'Visualizar',
      tom: 'primario',
    });
  }

  if (opcoes.pode(opcoes.menu, 'EXCLUSAO')) {
    acoes.push({
      aoAcionar: opcoes.aoExcluir,
      chave: 'excluir',
      dica: 'Excluir',
      icone: 'excluir',
      rotulo: (linha) => `Excluir ${opcoes.nomeDe(linha)}`,
      titulo: 'Excluir',
      tom: 'perigo',
    });
  }

  return acoes;
}
