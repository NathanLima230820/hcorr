export interface Credencial {
  readonly login: string;
  readonly senha: string;
}

export interface Sessao {
  readonly login: string;
  readonly nome: string;
  readonly token: string;
  readonly trocarSenha: boolean;
}

export interface TrocaDeSenha {
  readonly novaSenha: string;
  readonly senhaAtual: string;
}
