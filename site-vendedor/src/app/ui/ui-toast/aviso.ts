export type TipoDeAviso = 'erro' | 'sucesso';

export interface Aviso {
  readonly id: number;
  readonly mensagem: string;
  readonly tipo: TipoDeAviso;
}
