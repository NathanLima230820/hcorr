export interface Pagina<T> {
  readonly conteudo: readonly T[];
  readonly pagina: number;
  readonly tamanho: number;
  readonly total: number;
  readonly ultima: boolean;
}
