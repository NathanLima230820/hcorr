---
inclusion: always
---

# HCorr — Guia do projeto

CRM para corretoras de plano de saúde. Projeto novo, sem legado: nada é herdado de outro
repositório. Roda local por enquanto; a versão final vai para Tomcat.

Stack: Angular 22 + Tailwind 4 no frontend, Spring Boot 4.2.0 / Java 21 / Maven no backend,
banco H2 em arquivo.

Detalhes por área (carregados ao mexer nos arquivos):
- `backend.md` — arquitetura, padrões de código, dados, segurança, erros.
- `frontend.md` — Angular, Tailwind, estrutura de pastas, componentes.

**Estado do trabalho: `.kiro/estado-do-projeto.md`.** Ler no início de toda sessão, antes de
propor qualquer task, e atualizar ao concluir cada task. Ele tem onde paramos, as armadilhas
já resolvidas e as decisões pendentes.

## Fluxo de trabalho (regra do usuário, vale para toda conversa)

Desenvolvimento por FEATURE, com aprovação task a task:

1. Antes de QUALQUER implementação de código, montar a lista de tasks e EXIBIR ao usuário.
2. Executar UMA task por vez, somente após a aprovação explícita dele.
3. Ao concluir a task, atualizar a lista exibida (status) e aguardar nova aprovação.
4. Nunca emendar várias tasks numa rodada; nunca avançar para a próxima sem aprovação.

O objetivo da regra é o usuário acompanhar cada alteração no código.

## Autorizações concedidas pelo usuário

Liberado sem pedir de novo:
- Criar e alterar qualquer arquivo dentro de `C:\DEV\pessoal\HCorr`.
- Rodar comandos e scripts PowerShell para procurar, listar e ler arquivos.
- Git SOMENTE de leitura, para consultar e ler commits: `git log`, `git show`, `git diff`,
  `git status`, `git blame`, `git branch --list`, `git remote -v`.

Exige aprovação explícita, caso a caso:
- DELETAR arquivo, pasta ou trecho de código. Nunca apagar nada por conta própria, nem
  como efeito colateral de outra alteração (sem `rm`, `Remove-Item`, sobrescrita que
  descarte código existente).
- QUALQUER comando git que não seja de leitura: `init`, `add`, `commit`, `push`, `pull`,
  `fetch`, `merge`, `rebase`, `checkout`, `switch`, `restore`, `stash`, `reset`, `clean`,
  `tag`, `branch` (criar ou apagar), alteração de config ou de remote.
- Qualquer escrita fora de `C:\DEV\pessoal\HCorr`.

Quando uma task parecer exigir remoção, parar, mostrar o que sairia e esperar a decisão.

## Estrutura do repositório

- `backend/` — API REST (Spring Boot, packaging war).
- `frontend/` — SPA Angular, navegação por abas, SEM rotas.
- `.kiro/steering/` — estas regras.

## Banco de dados

- H2 em arquivo (`./data/hcorr`), console habilitado só no perfil `dev`.
- O schema é NOSSO: migrations versionadas com Flyway em
  `backend/src/main/resources/db/migration`, em SQL ANSI.
- Migrar para Oracle ou MySQL depois é REQUISITO. Nada de dialeto específico:
  - Acesso a dados por JPQL/HQL, Criteria ou Specifications. SQL nativo é PROIBIDO sem
    autorização explícita do usuário, caso a caso.
  - IDs com `GenerationType.IDENTITY` (MySQL não tem sequences).
  - Tipos portáveis: `boolean`, `String`, `LocalDate`, `LocalDateTime`, `BigDecimal`.
    Flag é `boolean` de verdade, nunca `CHAR(1)` com 'S'/'N'.
  - `ddl-auto: validate`. Quem cria e altera tabela é a migration, não o Hibernate.
- Migration já aplicada NÃO se edita: corrigir com uma nova migration.

## Regras invioláveis

- SEM comentários em código (Java, TS, HTML, CSS). Arquivos `.md` podem ter texto.
- pt-br em código, identificadores, UI, mensagens e commits.
- Imports em ordem alfabética. Backend: dentro de cada grupo. Frontend: pacotes primeiro,
  relativos depois, pelo caminho do módulo, case-sensitive.
- Mensagem de crítica ou erro ao usuário sempre em pt-br e terminando com `!`.
- Entrada inválida do usuário (datas, números, ids) é erro de negócio 400/404 com mensagem,
  nunca 500.
- Valor que vai ao banco sempre por parâmetro nomeado, nunca concatenado na consulta.
- Nunca `window.alert`, `window.confirm` ou `window.prompt`: usar os serviços de diálogo
  do próprio app.
- Segredos (JWT, credencial de banco) por variável de ambiente. Nunca no código, nunca
  commitados.

## Validação antes de entregar uma task

```
cd backend
.\mvnw.cmd -q -DskipTests compile

cd frontend
npx ng build
```
