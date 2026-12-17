export type TipoDePessoa = 'PESSOA_FISICA' | 'PESSOA_JURIDICA';

export type Sexo = 'FEMININO' | 'MASCULINO';

export const ROTULO_DO_TIPO: Readonly<Record<TipoDePessoa, string>> = {
  PESSOA_FISICA: 'Pessoa física',
  PESSOA_JURIDICA: 'Pessoa jurídica',
};

export const SIGLA_DO_TIPO: Readonly<Record<TipoDePessoa, string>> = {
  PESSOA_FISICA: 'PF',
  PESSOA_JURIDICA: 'PJ',
};

export const ROTULO_DO_SEXO: Readonly<Record<Sexo, string>> = {
  FEMININO: 'Feminino',
  MASCULINO: 'Masculino',
};

export const UFS: readonly string[] = [
  'AC',
  'AL',
  'AM',
  'AP',
  'BA',
  'CE',
  'DF',
  'ES',
  'GO',
  'MA',
  'MG',
  'MS',
  'MT',
  'PA',
  'PB',
  'PE',
  'PI',
  'PR',
  'RJ',
  'RN',
  'RO',
  'RR',
  'RS',
  'SC',
  'SE',
  'SP',
  'TO',
];

export interface FiltroDeClientes {
  readonly apenasAtivos: boolean;
  readonly termo: string;
}

export interface Cliente {
  readonly ativo: boolean;
  readonly cidade: string | null;
  readonly documento: string;
  readonly id: number;
  readonly nome: string;
  readonly tipo: TipoDePessoa;
  readonly uf: string | null;
}

export interface ClienteRequisicao {
  readonly ativo: boolean;
  readonly bairro: string | null;
  readonly celular: string | null;
  readonly cep: string | null;
  readonly cidade: string | null;
  readonly complemento: string | null;
  readonly dataNascimento: string | null;
  readonly documento: string;
  readonly email: string | null;
  readonly logradouro: string | null;
  readonly nome: string;
  readonly nomeContato: string | null;
  readonly nomeFantasia: string | null;
  readonly numero: string | null;
  readonly sexo: Sexo | null;
  readonly telefone: string | null;
  readonly tipo: TipoDePessoa;
  readonly uf: string | null;
}

export interface ClienteEdicao extends ClienteRequisicao {
  readonly id: number;
  readonly vendedorNome: string | null;
}

export interface ClienteSalvo {
  readonly ativo: boolean;
  readonly documento: string;
  readonly id: number;
  readonly nome: string;
  readonly tipo: TipoDePessoa;
}

export interface Endereco {
  readonly bairro: string | null;
  readonly cep: string;
  readonly cidade: string | null;
  readonly complemento: string | null;
  readonly logradouro: string | null;
  readonly uf: string | null;
}
