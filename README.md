# HCorr

CRM para corretoras de plano de saúde. API REST em Spring Boot e SPA em Angular com navegação
por abas, sem rotas. Hoje roda local; a versão final é publicada como war em Tomcat.

## Stack

| Camada | Tecnologia |
|---|---|
| Backend | Spring Boot 4.2.0, Java 21, Maven (packaging war) |
| Dados | Spring Data JPA, Hibernate, H2 em arquivo, Flyway |
| Segurança | Spring Security com JWT (jjwt), BCrypt |
| Frontend | Angular 22 (standalone, signals), Tailwind CSS 4, TypeScript strict |
| Testes | JUnit 5, Mockito, AssertJ no backend; Vitest no frontend |

## Requisitos

- JDK 21
- Node 22 LTS
- Maven não precisa estar instalado: o build sai pelo Maven Wrapper (`mvnw`)

## Antes do primeiro boot

O backend exige a variável de ambiente `JWT_SECRET`, com no mínimo 32 caracteres, em
**todos** os perfis. Não existe valor padrão no repositório, de propósito: segredo não se
versiona. Sem a variável, a aplicação não sobe e a mensagem aponta a propriedade e o arquivo.

Para gerar um segredo forte e gravá-lo no seu usuário do Windows, sem exibi-lo em tela:

```powershell
$bytes = [byte[]]::new(48)
[System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
[Environment]::SetEnvironmentVariable('JWT_SECRET', [Convert]::ToBase64String($bytes), 'User')
```

Use `RandomNumberGenerator::Create().GetBytes(...)`, e não `RandomNumberGenerator::Fill(...)`:
o segundo não existe no PowerShell 5.1, falha sem interromper o script e deixa o array todo
zerado, gerando um segredo previsível com aparência de aleatório.

Reabra o terminal depois disso, para a variável entrar no ambiente. Para valer apenas na
sessão atual, use `$env:JWT_SECRET = '...'`.

Trocar o segredo invalida todos os tokens já emitidos, o que obriga a fazer login de novo.

## Como rodar

Suba o backend primeiro: a aba Início consulta `GET /api/status` ao abrir.

### Backend

```
cd backend
.\mvnw.cmd spring-boot:run
```

API em `http://localhost:8080/api`. Console do H2 em `http://localhost:8080/api/h2`
(somente no perfil `dev`).

### Frontend

```
cd frontend
npm install
npm start
```

Aplicação em `http://localhost:4200`. O endereço da API é lido em runtime de
`frontend/public/config.json`, para trocar de ambiente sem rebuild.

### Site do vendedor

```
cd site-vendedor
npm install
npm start
```

Site em `http://localhost:4300`, só para usuários de vendedor (criados pelo cadastro de
vendedores do HCorr). A API é a mesma, lida de `site-vendedor/public/config.json`; as rotas do
site ficam em `/api/portal/...`.

## Usuário inicial

No perfil `dev`, se a tabela `usuario` estiver vazia, o primeiro boot cria:

```
login: admin
senha: admin
```

A senha é gravada como hash BCrypt, nunca em texto puro. Essa credencial é **provisória** e
serve apenas ao desenvolvimento local: troque antes de qualquer publicação. No perfil `prod`
não há semeadura nem senha padrão.

## Variáveis de ambiente

| Variável | Default | Observação |
|---|---|---|
| `JWT_SECRET` | — | **obrigatória em todos os perfis**; mínimo 32 caracteres |
| `SPRING_PROFILES_ACTIVE` | `dev` | perfis: `dev`, `test`, `prod` |
| `SERVER_PORT` | `8080` | |
| `JWT_EXPIRATION_MS` | `28800000` | 8 horas |
| `HCORR_CORS_ORIGENS` | `http://localhost:4200,http://localhost:4300` | origens liberadas no CORS (HCorr e site do vendedor), separadas por vírgula |
| `HCORR_CEP_URL` | `https://viacep.com.br/ws` | serviço de busca de endereço por CEP |
| `HCORR_CEP_TEMPO_LIMITE_MS` | `5000` | tempo máximo da busca de CEP |
| `HCORR_ADMIN_LOGIN` | `admin` | só no `dev` |
| `HCORR_ADMIN_SENHA` | `admin` | só no `dev` |
| `HCORR_DB_URL` | — | obrigatória no `prod` |
| `HCORR_DB_USERNAME` | — | obrigatória no `prod` |
| `HCORR_DB_PASSWORD` | — | obrigatória no `prod` |

Os testes não precisam de nenhuma variável: o perfil `test` usa H2 em memória e um segredo
fixo de teste, declarado em `backend/src/test/resources/application-test.yml`.

## Banco e migrations

O banco de desenvolvimento fica em `backend/data/hcorr` e está fora do versionamento.

O schema é versionado com Flyway em `backend/src/main/resources/db/migration`, em SQL ANSI,
pensado para migrar depois para Oracle ou MySQL. `ddl-auto` é `validate`: quem cria e altera
tabela é a migration, nunca o Hibernate. Migration já aplicada não se edita; a correção vem
em uma migration nova.

## Versões

API e tela têm versões próprias, em `major.minor.patch`:

| Lado | Onde fica | Histórico |
|---|---|---|
| API | `backend/pom.xml` (`<version>`) | `backend/CHANGELOG.md` |
| Tela | `frontend/package.json` (`version`) | `frontend/CHANGELOG.md` |
| Site do vendedor | `site-vendedor/package.json` (`version`) | `site-vendedor/CHANGELOG.md` |

A tela declara a menor API que aceita em `frontend/package.json` → `hcorr.apiMinima`. Toda
resposta da API leva a versão no cabeçalho `X-Versao-Api`. Se o major for outro, ou se a API
for mais velha que a mínima, a tela bloqueia o uso e pede para atualizar a página. As regras
de quando subir cada número estão em `.kiro/steering/hcorr.md`.

## Endpoints públicos

| Método | Caminho | Função |
|---|---|---|
| `GET` | `/api/status` | aplicação, versão, perfil e instante |
| `POST` | `/api/autenticacao/login` | recebe `login` e `senha`, devolve o JWT |
| `POST` | `/api/portal/autenticacao/login` | login do site, só para vendedor |

Todo o resto exige o cabeçalho `Authorization: Bearer <token>`.

Erro de negócio responde com um corpo padrão (`timestamp`, `status`, `mensagem` e campos
criticados), com a mensagem em português pronta para exibição.

## Estrutura

```
backend/            API REST, package-by-feature em com.hcorr
  shared/           config, security, exception, util
  common/           entidades e repositórios de fato compartilhados
  features/<nome>/  controller, service, repository, entity, dto
frontend/           SPA Angular
  src/app/core/     serviços singleton, interceptors HTTP, abas
  src/app/layout/   shell, barra de abas, menu
  src/app/ui/       componentes de interface reutilizáveis
  src/app/features/ uma pasta por feature
site-vendedor/      site do vendedor (Angular com rotas), clientes e meus dados
.kiro/              regras do projeto e estado do trabalho
```

`frontend/README.md` é o arquivo gerado pelo Angular CLI, com os comandos padrão da ferramenta.

## Validação

```
cd backend
.\mvnw.cmd -B test
.\mvnw.cmd -B -DskipTests package

cd frontend
npx ng build
npx ng test --watch=false
npx prettier --check .

cd site-vendedor
npx ng build
npx ng test --watch=false
npx prettier --check .
```

## Deploy

`.\mvnw.cmd -DskipTests package` gera `backend/target/hcorr.war`. O war exige **Tomcat 11 ou
superior**, baseline do Spring Boot 4, e o perfil `prod` com as variáveis de ambiente
obrigatórias definidas.
