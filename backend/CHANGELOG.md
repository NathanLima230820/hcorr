# Changelog — API (backend)

Versões em `major.minor.patch`. A versão fica em `backend/pom.xml` e sai em `GET /api/status`
e no cabeçalho `X-Versao-Api` de toda resposta.

## [1.5.0] — a commitar

### Adicionado

- Tabelas de comissão em `/tabelas-comissao` (migration `V16`): percentuais da corretora
  (0% a 1.000%, sobre a parcela) e do vendedor (0% a 100%, sobre o que a corretora recebeu),
  por parcela, com a última linha como vitalício; combo `/tabelas-comissao/selecao`.
- Vínculos de comissão do vendedor (migration `V17`): cada plano aponta para uma tabela,
  salvos junto com o vendedor em `comissoes`.
- Combo `/planos/selecao?operadoraId=` com os planos ativos da operadora.
- Menu `TABELAS_COMISSAO` nos perfis de acesso.

### Alterado

- Plano ou tabela de comissão ligados a um vendedor não podem ser excluídos.
- Quem acessa Vendedores usa os combos de operadoras, planos e tabelas de comissão.

## [1.4.0] — commit `fc79866`

### Adicionado

- Parâmetros gerais em `/parametros-gerais` (migration `V11`), com a senha padrão do vendedor
  guardada só em hash.
- Troca obrigatória de senha (migration `V12`): `trocarSenha` no login, `POST
  /autenticacao/trocar-senha` e 403 "Troque a senha para continuar!" enquanto estiver pendente.
- Bancos em `/bancos` (migration `V13`), com o combo `/bancos/selecao`.
- Vendedores em `/vendedores` (migration `V14`): cria o usuário do vendedor com login gerado
  (`nlima`, `nlima1`...) e a senha padrão; dados de pagamento opcionais.
- `POST /usuarios/{id}/redefinir-senha` para o usuário de vendedor.
- Portal do vendedor: `POST /portal/autenticacao/login`, `/portal/clientes` e
  `/portal/meus-dados`, com a autoridade `PORTAL:VENDEDOR`; cliente ganha `vendedor_id`
  (migration `V15`) e o `editar` devolve `vendedorNome`.
- Menus `PARAMETROS_GERAIS`, `BANCOS` e `VENDEDORES` nos perfis de acesso.

### Alterado

- Usuário criado pelo admin, ou com senha mudada por ele, precisa trocar a senha no próximo
  login.
- Vendedor não entra no HCorr; usuário de vendedor não é alterado nem excluído pela tela de
  usuários.
- Banco usado por vendedor e vendedor com clientes não podem ser excluídos.
- CORS libera também `http://localhost:4300` por padrão.

## [1.3.0] — commit `324df8b`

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
