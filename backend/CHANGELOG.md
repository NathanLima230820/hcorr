# Changelog — API (backend)

Versões em `major.minor.patch`. A versão fica em `backend/pom.xml` e sai em `GET /api/status`
e no cabeçalho `X-Versao-Api` de toda resposta.

## [1.2.0] — a commitar

### Adicionado

- Clientes PF e PJ em `/clientes`: documento único, validação de CPF ou CNPJ pelo tipo, sexo e
  nascimento obrigatórios na PF.
- Busca de endereço por CEP em `/enderecos/cep/{cep}` (ViaCEP), com 503 e mensagem quando o
  serviço externo falha.
- Menu `CLIENTES` nos perfis de acesso (migration `V8`).

## [1.1.0] — commit `bc71049`

### Adicionado
- Cabeçalho `X-Versao-Api` em toda resposta, liberado no CORS.
- Login devolve `perfilAcessoNome`.

## [1.0.0] — commit `480dd91`

Base do versionamento.

### Adicionado
- Autenticação JWT, usuários, operadoras, planos (com acomodação) e perfis de acesso.
- Permissão por menu e operação em todos os endpoints.
