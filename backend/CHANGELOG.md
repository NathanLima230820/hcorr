# Changelog — API (backend)

Versões em `major.minor.patch`. A versão fica em `backend/pom.xml` e sai em `GET /api/status`
e no cabeçalho `X-Versao-Api` de toda resposta.

## [1.1.0] — commit `bc71049`

### Adicionado
- Cabeçalho `X-Versao-Api` em toda resposta, liberado no CORS.
- Login devolve `perfilAcessoNome`.

## [1.0.0] — commit `480dd91`

Base do versionamento.

### Adicionado
- Autenticação JWT, usuários, operadoras, planos (com acomodação) e perfis de acesso.
- Permissão por menu e operação em todos os endpoints.
