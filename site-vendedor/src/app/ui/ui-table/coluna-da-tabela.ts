import { NomeDoIcone, TomDoIcone } from '../ui-icone/icone';

export type AlinhamentoDaColuna = 'centro' | 'fim' | 'inicio';

export interface IconeDaCelula {
  readonly nome: NomeDoIcone;
  readonly tom: TomDoIcone;
}

export interface ColunaDaTabela<T> {
  readonly alinhamento?: AlinhamentoDaColuna;
  readonly chave: string;
  readonly extenso?: (linha: T) => string;
  readonly icone?: (linha: T) => IconeDaCelula | null;
  readonly largura?: string;
  readonly texto: (linha: T) => string;
  readonly titulo: string;
}

export interface AcaoDaTabela<T> {
  readonly aoAcionar: (linha: T) => void;
  readonly chave: string;
  readonly dica?: string;
  readonly icone: NomeDoIcone;
  readonly rotulo: (linha: T) => string;
  readonly titulo: string;
  readonly tom?: TomDoIcone;
}
