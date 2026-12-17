export interface CampoComErro {
  readonly campo: string;
  readonly mensagem: string;
}

export interface ApiError {
  readonly caminho: string;
  readonly campos: readonly CampoComErro[];
  readonly erro: string;
  readonly instante: string;
  readonly mensagem: string;
  readonly status: number;
}
