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
- `site-vendedor/` — site do vendedor, Angular separado e mais simples, COM rotas
  (`site-vendedor.md`).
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

## Versionamento (regra do usuário)

Duas versões independentes em `major.minor.patch`:

- API: `backend/pom.xml` → `<version>`. Sai em `GET /status` e no cabeçalho `X-Versao-Api`.
- Tela: `frontend/package.json` → `version`, mais `hcorr.apiMinima`, a menor API que a tela
  aceita.
- Site do vendedor: `site-vendedor/package.json` → `version`, com o próprio `hcorr.apiMinima`
  e a mesma regra da tela. Tag `site-vX.Y.Z`.

A tela aceita a API quando o major é o mesmo de `apiMinima` e a API é igual ou mais nova.
Fora disso, a tela bloqueia o uso com a mensagem de versão incompatível.

| Tipo | API | Tela |
|---|---|---|
| MAJOR | quebra o contrato: tira ou renomeia endpoint ou campo, muda tipo, cria campo obrigatório na entrada | passa a exigir um major novo da API |
| MINOR | endpoint ou campo opcional novo, feature nova, migration compatível | tela ou feature nova |
| PATCH | correção sem mudar contrato | correção ou ajuste visual |

Quando a tela passa a usar algo novo da API, `apiMinima` sobe para a versão da API que trouxe
aquilo. Major novo da API exige `apiMinima` no mesmo major.

**Ritual antes de todo commit** (o commit é do usuário):

1. Quando o usuário disser que vai commitar, ler `git status` e `git diff` e separar o que
   mudou na API e na tela.
2. Mostrar uma tabela: lado, versão atual, versão proposta, tipo e motivo, mais o
   `apiMinima`. Lado sem mudança fica igual.
3. Esperar o usuário confirmar ou trocar o tipo.
4. Só então atualizar `pom.xml`, os `package.json` e os `CHANGELOG.md` (`backend/`,
   `frontend/` e `site-vendedor/`), e rodar a validação.
5. Sugerir as tags `api-vX.Y.Z`, `front-vX.Y.Z` e `site-vX.Y.Z`. Tag é comando do usuário.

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

cd site-vendedor
npx ng build
```
