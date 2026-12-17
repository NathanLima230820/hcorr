# Changelog — API (backend)

Versões em `major.minor.patch`. A versão fica em `backend/pom.xml` e sai em `GET /api/status`
e no cabeçalho `X-Versao-Api` de toda resposta.

## [1.3.0] — a commitar

### Adicionado

- Tabelas de preço em `/tabelas-preco`: faixas etárias editáveis por tabela (nascem com as 10
  da ANS), valor por plano em cada faixa, vigência e nome único por operadora (migration `V10`).
- `GET /tabelas-preco/planos?operadoraId=` com os planos ativos da operadora.
- Acomodação `AMBULATORIAL` no plano (migration `V9`).
- Menu `TABELAS_PRECO` nos perfis de acesso.

### Alterado

- Plano usado em tabela de preço não pode ser excluído.
- Parâmetro obrigatório ausente na URL devolve 400 com mensagem.

## [1.2.0] — commit `8db97c2`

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
