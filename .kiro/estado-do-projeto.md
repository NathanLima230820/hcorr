# HCorr — estado do projeto

Última atualização: 03/12/2026, ao fim da Task 14.

## Onde paramos

| # | Task | Status |
|---|---|---|
| 1 a 10 | Steering, scaffolds, erros, CORS, JWT, abas, login, reautenticação | concluídas |
| 2 | `.gitignore`, `README.md`, repositório no GitHub | concluída |
| 11 | Backend de usuários: CPF, CRUD completo, guardas de exclusão | concluída |
| 12 | `ui-table` com rolagem infinita, `ui-dialog`, abas com parâmetro, steering | concluída |
| 13 | Feature de usuários no frontend: listagem, cadastro e edição | concluída |
| 14 | Padrão visual de listagem, ícones e grid com colunas de ação | concluída |
| — | Próxima feature de negócio (a definir com o usuário) | aguarda definição |

Testes hoje: **58 no backend, 115 no frontend**.

### O que a Task 14 entregou

- `ui/ui-icone/`: ícones por nome em pt-br, com `tom`. **Único arquivo do app que importa Font
  Awesome** (`@fortawesome/angular-fontawesome` 5.1.0 + core + free-solid, SVG com
  tree-shaking, sem webfont).
- `ui-table` com **colunas de ação declarativas**: cada ação é uma coluna com cabeçalho próprio
  (`Editar`, `Excluir`), botão só de ícone com `aria-label` do registro e `title` do verbo.
- Coluna de booleano virou ícone (check verde, X vermelho) mantendo `texto` como nome acessível.
- Tela de usuários no padrão novo: sem título, cabeçalho em bloco branco próprio, ordem
  Novo → busca → Apenas ativos → Atualizar, sem botão Pesquisar (`Enter` no campo).
- **Apenas ativos vem marcado por padrão**, então a listagem abre filtrada.
- O padrão foi gravado no `frontend.md`, nas seções "Tela de listagem", "Grid" e "Ícones".
- Campo de busca com `min-w-0 flex-1`: ocupa o espaço livre e empurra o checkbox e o Atualizar
  para o fim do bloco. Os outros controles levam `shrink-0` e a linha não quebra. O `min-w-0`
  é obrigatório: item de flex nasce com `min-width: auto` e sem ele o input estoura o bloco.
- **Tom de ícone padrão é `herdado`**: o componente não aplica classe de cor e o SVG do Font
  Awesome (`fill: currentColor`) assume a cor do pai. Foi o que resolveu o `+` escuro no botão
  azul — a causa era eu passar `tom="neutro"` e sobrepor a herança. Ícone em botão colorido
  **não leva `tom`**; `tom` explícito só quando a cor significa algo, como no booleano da grid.
- `ui-icone.spec.ts` trava isso: o padrão não aplica classe de cor (`className` é exatamente
  `inline-flex`) e com `tom` a classe aparece.

### Custo do Font Awesome, para decidir com número

O chunk de `usuarios` foi de 14 kB para **113,5 kB brutos (26,7 kB transferidos)**. Quase 99 kB
disso é o `fontawesome-svg-core`, que entra inteiro na primeira tela que usa ícone. Em troca
vêm nomes familiares do mksaude e um conjunto grande pronto. Se algum dia esse peso incomodar,
trocar o miolo do `ui-icone` por SVG inline mexe em **um arquivo**, que foi o motivo de isolar
a dependência ali.

### O que a Task 13 entregou

- `features/usuarios/usuarios.ts`: aba de listagem com busca por nome, login ou CPF, checkbox
  "Apenas ativos", botões Pesquisar, Atualizar e Novo, e a grid com Editar e Excluir.
- `features/usuarios/components/cadastro-de-usuario/`: aba de cadastro e edição, com checkbox
  "Alterar a senha" na edição e `ativo` marcado por padrão no novo.
- `features/usuarios/models/` e `services/servico-de-usuarios.ts` (`TAMANHO_DA_PAGINA = 100`).
- `core/http/pagina.ts`: o espelho de `PaginaResponse` do backend.
- `shared/formatadores/cpf.ts`: `formatarCpf` e `somenteDigitos`, reaproveitáveis no cadastro de
  clientes.
- `usuarios` registrado no `catalogo-de-abas`, o que já o faz aparecer no menu lateral.

## Feature de usuários: decisões que valem lembrar

- **Senha nunca sai do servidor.** Nenhum DTO de resposta tem o campo. Na edição, o campo só
  aparece ao marcar "Alterar a senha"; sem marcar, o `PUT` vai sem a chave `senha` e o backend
  preserva o hash. Está coberto por teste nas duas pontas.
- **Exclusão é física** (`DELETE` apaga a linha), decisão do usuário. Duas guardas no service:
  não exclui o próprio usuário logado, e não exclui o último usuário ativo. A segunda importa
  porque em `prod` não existe semeadura: apagar o último trancaria todo mundo fora.
- **CPF**: opcional, único (`uk_usuario_cpf`), guardado só com dígitos, validado com `@CPF` do
  Hibernate Validator, que confere dígito verificador. A tela aceita com ou sem pontuação e
  limpa antes de enviar; a grid exibe formatado.
- **A listagem acumula as páginas**, a grid não. Quem sabe quando zerar a lista é a tela: busca
  nova, troca de filtro e "Atualizar" resetam para a página 0.
- **A aba de edição é uma por usuário**, com id `usuarios-editar-{id}`. Reabrir o mesmo usuário
  reaproveita a aba. Excluir um usuário fecha a aba de edição dele, se estiver aberta.
- **A comunicação da aba de cadastro com a listagem é por callback em input** (`aoSalvar`), porque
  `ngComponentOutlet` passa inputs mas não liga outputs. A listagem também passa `idDaAba`, que é
  como a tela de cadastro se fecha depois de salvar.
- **A barra de filtros não usa Signal Forms**, só signals e `(input)`/`(change)` tipados: não é
  formulário de dados, é filtro. Signal Forms fica no cadastro, que é o formulário de verdade.
- **Senha e CPF são criticados à mão no cadastro**, não pelo schema, porque as duas regras são
  condicionais (senha depende de criar ou de "alterar senha"; CPF só vale se preenchido). O
  schema cuida de nome e login. O backend é a autoridade de qualquer forma.
- **A coluna de ações é uma só**, com os dois botões lado a lado, em vez de duas colunas
  separadas como pedido originalmente. Mudar exige o conceito de "coluna de template" no
  `ui-table`.

## Sessão no frontend

- **Token só em memória**, num signal. Fechar a aba, dar F5 ou reiniciar o projeto sempre cai na
  tela de login. Pedido explícito do usuário.
- **Um 401 não expulsa o usuário.** Abre o modal de reautenticação, e ao acertar a senha a chamada
  que falhou é repetida sozinha. Abas, formulários e estado continuam intactos.
- **Abrir a aba inicial está amarrado ao output `(autenticou)` da tela de login**, não ao estado da
  sessão. É de propósito: a reautenticação cria sessão nova SEM reabrir abas.
- O cabeçalho avisa "Sua sessão expira em N min!" nos últimos 5 minutos, lendo o `exp` do JWT.

## Ordem dos interceptors: não reordenar sem entender

`[interceptorDeToken, interceptorDaApi, interceptorDeErro, interceptorDeReautenticacao]`

- `interceptorDeToken` primeiro, porque decide pelo prefixo `/` da URL original.
- `interceptorDeReautenticacao` último, porque só ele pode ver o `HttpErrorResponse` cru. Antes do
  `interceptorDeErro` receberia um `Error` já traduzido e não leria o status 401.
- Por ser o último, vê a URL já absoluta: o filtro do login usa `endsWith('/autenticacao/login')`.
  Sem esse filtro, senha errada dispararia reautenticação em laço infinito.
- Na repetição, `proximo()` vai direto ao backend e não passa pelo `interceptorDeToken`, então o
  interceptor de reautenticação põe o `Authorization` novo na mão.

## Segredo e ambiente

- `application-dev.yml` usa `segredo: ${JWT_SECRET}`, **sem default**, igual ao `prod`.
- **Esta máquina precisa de `JWT_SECRET`** (mínimo 32 caracteres) para subir a API.
- **Processo herda ambiente de quem o lançou.** Criar a variável com o IntelliJ aberto não
  resolve: reiniciar a IDE, ou definir em Run > Edit Configurations > Environment variables.
- Testes NÃO precisam da variável: o perfil `test` tem segredo próprio em `application-test.yml`.
- Java: o IntelliJ roda com JDK 25, o Maven usa o 21 e o projeto declara 21. Vale alinhar a IDE.
- Node 22.23.3 (`nvm use 22`); a 14.21.3 da máquina não roda Angular 22.
- **PowerShell 5.1**, não 7.
- Versões: Spring Boot 4.2.0, Angular 22.3.0, Tailwind 4.1, Vitest 5, Maven 3.9.11, Git 2.52.

## Repositório

- `https://github.com/NathanLima230820/hcorr.git`, branch `main`, **público**.
- Um único commit até agora; histórico reescrito uma vez para tirar segredo da branch.
- **Há muito para commitar**: tasks 9, 11, 12, 13 e 14 inteiras, mais o movimento de `Usuario` e
  `UsuarioRepository` para `common/` (3 arquivos removidos do lugar antigo, autorizado). No
  último levantamento: 19 modificados, 23 novos, 3 removidos, sem nenhum build, log ou banco.
  Os comandos git são do usuário.
- `git log -S "<trecho>"` é a forma de checar se um valor sensível está alcançável na branch.

## Validação

```
cd backend
.\mvnw.cmd -B test
.\mvnw.cmd -B -DskipTests package

cd frontend
npx ng build
npx ng test --watch=false
npx prettier --check .
```

## Armadilhas já resolvidas (não repetir)

### Frontend

- **`[formField]` proíbe `name` e `maxlength` no HTML** (NG8022). O `maxLength()` do schema é que
  põe o atributo.
- **A diretiva é `FormField` com binding `[formField]`**, de `@angular/forms/signals`.
  `FieldState` expõe `touched`, `dirty`, `invalid`, `valid` e `errors` como signals.
- **Input booleano precisa de binding**: `destrutivo="true"` passa a string e quebra com `TS2322`;
  o certo é `[destrutivo]="true"`.
- **`fixture.whenStable()` não espera promessa do componente nem `import()` dinâmico.** No Angular
  zoneless ele só espera a detecção de mudanças assentar. Para algo que depende de `await`
  interno, usar um laço alternando `whenStable()` e `setTimeout`, esperando a CONDIÇÃO final.
- **`querySelector` antes do primeiro `whenStable()` devolve `null`.**
- **Busca de botão por texto dá falso positivo** quando a tela tem o mesmo rótulo em dois lugares
  (o "Excluir" da linha e o "Excluir" do diálogo). Filtrar por `closest('[role="dialog"]')` ou
  buscar dentro do diálogo.
- **No modal fechável, o primeiro focável é o botão "Fechar"**, que vem antes do `ng-content`.
- **`IntersectionObserver` não existe no jsdom.** O `ui-table` verifica antes de usar e degrada
  para o botão "Carregar mais"; nos testes de rolagem há um observador falso no `globalThis`,
  removido no `afterEach`.
- **Componente de aba que faz HTTP quebra o `app.spec.ts`.** O `TestBed` do `App` precisa de
  `provideHttpClient()` e `provideHttpClientTesting()`.

### Backend

- **Spring Boot 4 modularizou tudo.** Sem o módulo específico a configuração fica inerte EM
  SILÊNCIO: `spring-boot-flyway`, `spring-boot-h2console`, `spring-boot-starter-webmvc-test`
  (pacote `org.springframework.boot.webmvc.test.autoconfigure`), `spring-boot-starter-data-jpa-test`
  (pacote `org.springframework.boot.data.jpa.test.autoconfigure`).
- **`@WebMvcTest` instancia o `FiltroJwt` mas não o `ServicoDeToken`.** Precisa de
  `@MockitoBean ServicoDeToken` e `@WithMockUser`.
- **`ApplicationRunner` roda DEPOIS do log `Started HcorrApplication`.**
- **Teste ia escrever no banco de desenvolvimento.** Resolvido com `application-test.yml` e
  `@ActiveProfiles("test")`. **Teste novo precisa dessa anotação.**
- **Migration de coluna nova usa `ADD COLUMN`** (forma ANSI, serve H2 e MySQL). Oracle exige
  `ADD (coluna tipo)`, e aí será preciso migration por fabricante no Flyway.

### Ambiente

- **Não escrever valor de segredo na documentação.** `.md` é versionado igual a código.
- **`RandomNumberGenerator::Fill` não existe no PowerShell 5.1.** Falha sem interromper o script e
  deixa o array **zerado**, gerando segredo previsível. Usar
  `[System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)`.
- **`Set-Content -Encoding UTF8` no PowerShell 5.1 grava BOM.**
- **Argumento `-D` com ponto quebra no PowerShell.** Usar `"-Dmaven=3.9.11"` entre quotes.
- **JSON inline no `curl.exe` via PowerShell falha silenciosamente** por causa do escape de
  aspas: o comando não executa e a saída fica vazia. Gravar o corpo em arquivo e usar
  `-d "@arquivo.json"`.
- **O war exige Tomcat 11+** (baseline do Spring Boot 4).
- **H2 2.5.252 é mais novo do que o Flyway 12 certificou** (2.3.232): o aviso no boot é ruído.
- **Memória do Kiro Crew indisponível nesta sessão.** Persistência de regra vai para
  `.kiro/steering/`.

## Contratos do frontend

- URL que começa com `/` é da API; o `interceptorDaApi` põe o `endpoint` do `config.json` na
  frente. Qualquer outra (`config.json`, asset, `http://...`) passa intacta.
- O `interceptorDeToken` manda `Authorization: Bearer` quando existe sessão, nunca no login.
- O `interceptorDeErro` sempre entrega um `Error` com mensagem pt-br pronta para a tela.
- Listagem paginada chega como `Pagina<T>`: `conteudo`, `pagina`, `tamanho`, `total`, `ultima`.
- `ui-table` recebe `colunas` (com função `texto` e `icone` opcional), `acoes`, `linhas`,
  `carregando`, `temMais`, `total`, e emite `carregarMais`. Cada item de `acoes` vira uma
  coluna com cabeçalho próprio.
- **Coluna devolve conteúdo por função, nunca HTML em string.** O padrão do mksaude usa
  `renderer` devolvendo HTML injetado com `bypassSecurityTrustHtml`, que desliga a sanitização
  do Angular; adotamos a ergonomia da declaração e recusamos o HTML em string, porque no dia em
  que um dado do registro entrar ali vira XSS armazenado.
- `ui-dialog` recebe `titulo`, `mensagem`, `destrutivo` e emite `confirmar` ou `cancelar`.
  Nunca usar `window.confirm`.
- `ui-icone` recebe `nome` (pt-br), `tom` (padrão `herdado`) e `rotulo` opcional. Com
  `rotulo` sai como `role="img"` com `aria-label`; sem, sai `aria-hidden`. É o **único**
  arquivo que importa `@fortawesome/*`.

## Decisões pendentes de você

- **Senha `admin` provisória** e ainda com default em `application-dev.yml`.

- **`FiltroJwt` não consulta o banco**: desativar um usuário só tem efeito quando o token expira
  (8h). Como a feature de usuários agora permite inativar, isso ficou mais visível.
- **Renovação silenciosa de token** no backend, para o usuário ativo nunca ver o modal.
- **`ui/ui-toast` não existe**: mensagens de sucesso e erro são inline. "Salvo com sucesso" hoje
  não aparece: a aba simplesmente fecha e a listagem recarrega.
- **Arquivo da aba na raiz da feature** (`usuarios.ts`, `inicio.ts`, `login.ts`) ao lado de pastas.
- **Logs de sessão não apagados**: `frontend/dev-server*.log` e `backend/target/boot-*.log`.
- **`@angular/router` continua no `package.json`** mesmo sem rotas.

## Pontos de entrada do código

- Backend: `com.hcorr.HcorrApplication`, segurança em `shared/security`, erros em
  `shared/exception`, envelope de página em `shared/dto`. Entidade e repositório de usuário em
  `common/`. Features em `features/<feature>`: `usuarios` é o exemplo completo de CRUD.
- Frontend: shell em `app.ts`, abas em `core/abas`, HTTP em `core/http`, sessão em
  `core/autenticacao`, componentes em `ui/ui-modal`, `ui/ui-dialog`, `ui/ui-table`. Feature nova
  entra em `features/<feature>` e se registra em `core/abas/catalogo-de-abas.ts`.
- API local: `http://localhost:8080/api`. Público: `GET /status` e `POST /autenticacao/login`.
  Usuários em `/usuarios` (listar, `{id}/editar`, criar, atualizar, excluir). Console do H2 em
  `/api/h2` no perfil dev. Frontend em `http://localhost:4200`.
