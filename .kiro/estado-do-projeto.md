# HCorr — estado do projeto

Última atualização: 03/12/2026, após remover o segredo versionado e reescrever o commit inicial.

## Onde paramos

| # | Task | Status |
|---|---|---|
| 5 | Node 22 LTS ativo | concluída |
| 1 | `.kiro/steering/` com regras e autorizações | concluída |
| 3 | Scaffold `backend/` (wrapper, pom, perfis, war) | concluída |
| 4 | `ApiError`, handler global, exceções, CORS, JWT | concluída |
| 6 | Scaffold `frontend/` Angular 22 + Tailwind 4 + abas | concluída |
| 7 | Backend e frontend validados juntos (config.json + CORS + `/api/status`) | concluída |
| 8 | Autenticação no backend: tabela `usuario`, migration, login emitindo JWT | concluída, 28 testes |
| 2 | `.gitignore`, `README.md`, repositório no GitHub | concluída |
| — | `JWT_SECRET` sem default: segredo fora do repositório | concluída |
| 9 | Tela de login no frontend, token no interceptor, abas só após autenticar | PRÓXIMA, aguarda aprovação |

## Segredo: como está agora

- `application-dev.yml` usa `segredo: ${JWT_SECRET}`, **sem default**, igual ao `prod`.
  Nenhum segredo vive no repositório.
- **Esta máquina precisa da variável `JWT_SECRET`** (mínimo 32 caracteres) antes de
  `mvnw spring-boot:run`, senão a aplicação não sobe. A mensagem de falha nomeia
  `hcorr.jwt.segredo`, mostra `Value: "${JWT_SECRET}"` e aponta `application-dev.yml`.
- Os testes NÃO precisam da variável: o perfil `test` traz segredo próprio em
  `src/test/resources/application-test.yml`.
- Trocar o segredo invalida todo token já emitido. Verificado: token assinado com o segredo
  anterior passa a receber 401.
- O placeholder de dev que existia antes foi exposto em repositório público e **está queimado**:
  não usar aquele valor em nada, nunca. Ele valia só no perfil `dev`, então o prejuízo prático
  foi nulo. O valor não é repetido aqui de propósito (ver armadilha abaixo).

## Repositório

- `https://github.com/NathanLima230820/hcorr.git`, branch `main`, **público**.
- Um único commit, `initial commit`, reescrito com `commit --amend` e
  `push --force-with-lease` para tirar o segredo do histórico da branch. O SHA muda a cada
  amend, então não vale anotar aqui.
- Conferido no histórico: nenhum arquivo de build, log ou banco entrou (103 arquivos).
- `git log -S "<trecho do segredo>"` é a forma de checar se um valor sensível ainda está
  alcançável na branch. Foi assim que descobrimos o vazamento na documentação.
- O push é feito pelo usuário. O Credential Manager do Windows está ativo no escopo system e
  abre janela do GitHub na autenticação. Não há chave SSH nem `gh` nesta máquina.
- São DOIS `.gitignore`: o da raiz (backend, logs, IDE, SO) e o `frontend/.gitignore` do Angular
  CLI, que cobre `dist`, `node_modules` e `.angular/cache` e libera os arquivos de `.vscode/`.

## Autenticação: como está hoje

- Usuário inicial `admin` / senha `admin`, **provisório**, só no perfil `dev`. Trocar depois.
  `HCORR_ADMIN_LOGIN` e `HCORR_ADMIN_SENHA` sobrescrevem sem recompilar.
- Em `prod` não há semeadura nem default: usuário inicial em produção é task própria.
- Senha é **hash BCrypt**, não cifra: não existe descriptografar. O login compara com
  `passwordEncoder.matches(senhaDigitada, hashSalvo)`. O salt é aleatório, então a mesma senha
  gera hashes diferentes e todos validam.
- **Sem perfil de acesso ainda.** O token sai com `perfis: []` e o `UserDetails` com autoridades
  vazias. Toda rota autenticada libera para qualquer usuário logado.
- Mensagens: senha errada e login inexistente devolvem o mesmo `Usuário ou senha inválidos!`,
  de propósito. Usuário inativo devolve `Usuário inativo!`, vazamento estreito e consciente.
- O JWT carrega `sub` (login), `perfis`, `iat` e `exp`. Expiração de 8 horas.

## Ambiente desta máquina

- Java: `java` no PATH é o JDK 25, mas o Maven usa o JDK 21 (`C:\Program Files\Java\jdk-21.0.12`).
  O build sai por `mvnw`, então o 21 é o que vale.
- Node: controlado por nvm. A versão correta é a 22.23.3 (`nvm use 22`); a máquina também tem
  a 14.21.3, que NÃO roda Angular 22. Conferir com `node -v` antes de mexer no frontend.
- **PowerShell 5.1**, não 7. Faz diferença: ver a armadilha do `RandomNumberGenerator`.
- Versões em uso: Spring Boot 4.2.0, Angular 22.3.0, Tailwind 4.1, Vitest 5, Maven 3.9.11,
  Git 2.52.
- Pode haver um `ng serve` seu já rodando na 4200 (watch mode pega as alterações sozinho).
  Conferir a porta antes de subir outro, e não derrubar processo que não é da sessão.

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

- **Não escrever valor de segredo na documentação.** O `.gitignore` protege arquivo de
  configuração, mas `.md` é versionado igual a código. Depois de tirar o default do
  `application-dev.yml`, o valor voltou ao repositório porque foi citado literalmente NESTE
  arquivo. Descrever o segredo ("o placeholder anterior"), nunca transcrevê-lo.
- **`RandomNumberGenerator::Fill` não existe no PowerShell 5.1** (.NET Framework). A chamada
  falha sem interromper o script e o array continua **todo zerado**, produzindo um "segredo"
  previsível com aparência de aleatório. Usar
  `[System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)`, que
  funciona nas duas versões. Vale para qualquer geração de material criptográfico aqui.
- **Spring Boot 4 modularizou tudo.** O starter não traz o recurso: falta o módulo específico,
  e sem ele a configuração fica inerte EM SILÊNCIO. Quatro casos:
  - Flyway: `flyway-core` precisa de `org.springframework.boot:spring-boot-flyway`.
  - Console do H2: `spring.h2.console.enabled` não faz nada sem `spring-boot-h2console`.
    Sintoma: 404 em `/api/h2`.
  - `@WebMvcTest`: exige `spring-boot-starter-webmvc-test` (test), pacote
    `org.springframework.boot.webmvc.test.autoconfigure`.
  - `@DataJpaTest`: exige `spring-boot-starter-data-jpa-test` (test), pacote
    `org.springframework.boot.data.jpa.test.autoconfigure`.
- **`@WebMvcTest` instancia o `FiltroJwt` mas não o `ServicoDeToken`.** O slice inclui `Filter`
  e exclui `@Service`. Todo `@WebMvcTest` precisa de `@MockitoBean ServicoDeToken` e
  `@WithMockUser`.
- **`ApplicationRunner` roda DEPOIS do log `Started HcorrApplication`.** Ler o log logo após
  essa linha não mostra a semeadura; conferir no banco.
- **Teste ia escrever no banco de desenvolvimento.** Resolvido com `application-test.yml`
  (H2 em memória) e `@ActiveProfiles("test")`. **Teste novo precisa dessa anotação.**
- **`Set-Content -Encoding UTF8` no PowerShell 5.1 grava BOM.** Gravar por ferramenta de
  escrita, ou `[System.IO.File]::WriteAllText` com `UTF8Encoding($false)`.
- **Argumento `-D` com ponto quebra no PowerShell.** Usar `"-Dmaven=3.9.11"` entre quotes.
- **Aspas em SQL via PowerShell para o `java.exe` são comidas no caminho.**
- **`fixture.whenStable()` não espera `import()` dinâmico.** Aguardar o `abrir()` do
  `ServicoDeAbas` antes de olhar o DOM.
- **Componente de aba que faz HTTP quebra o `app.spec.ts`.** O `TestBed` do `App` precisa de
  `provideHttpClient()` e `provideHttpClientTesting()`.
- **O war exige Tomcat 11+** (baseline do Spring Boot 4).
- **H2 2.5.252 é mais novo do que o Flyway 12 certificou** (2.3.232): o aviso no boot é ruído.
- **Memória do Kiro Crew indisponível nesta sessão.** Persistência de regra vai para
  `.kiro/steering/`.

## Contrato do HTTP no frontend

- URL que começa com `/` é da API: o `interceptorDaApi` põe o `endpoint` do `config.json` na
  frente. Qualquer outra (`config.json`, asset, `http://...`) passa intacta.
- O `interceptorDeErro` sempre entrega um `Error` com mensagem pt-br pronta para a tela.
- Ordem em `app.config.ts`: `[interceptorDaApi, interceptorDeErro]`.
- **Falta o interceptor do token JWT**: é da Task 9, junto com a tela de login.

## Decisões pendentes de você

- **Senha `admin` provisória** e ainda com default em `application-dev.yml`. Diferente do
  segredo de JWT, ela está documentada no README de propósito e o hash não está no repositório.
  Posso exigir `HCORR_ADMIN_SENHA` também, se quiser o mesmo rigor.
- **`FiltroJwt` não consulta o banco**: autenticação sai dos claims. Desativar um usuário só
  tem efeito quando o token expira (8h).
- **Arquivo da aba na raiz da feature.** `features/inicio/inicio.ts` ficou ao lado de `models/`
  e `services/`.
- **Logs de sessão não apagados**: `frontend/dev-server.log`, `frontend/dev-server-erro.log` e
  `backend/target/boot-*.log`. Fora do versionamento, mas apagar do disco exige sua aprovação.
- **`@angular/router` continua no `package.json`** mesmo sem rotas.

## Pontos de entrada do código

- Backend: `com.hcorr.HcorrApplication`, segurança em `com.hcorr.shared.security`, erros em
  `com.hcorr.shared.exception`. Features em `com.hcorr.features.<feature>`: `status` é o exemplo
  mínimo, `autenticacao` é o exemplo completo.
- Frontend: shell em `src/app/app.ts`, abas em `src/app/core/abas`, HTTP em `src/app/core/http`.
  Feature nova entra em `src/app/features/<feature>` e se registra em
  `core/abas/catalogo-de-abas.ts`.
- API local: `http://localhost:8080/api`. Público: `GET /status` e `POST /autenticacao/login`.
  Console do H2 em `/api/h2` (perfil dev). Frontend em `http://localhost:4200`.
