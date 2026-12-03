---
inclusion: fileMatch
fileMatchPattern: "frontend/**"
---

# HCorr — Frontend (Angular 22 + Tailwind 4)

Local: `frontend/`. SPA de página única com navegação por ABAS, sem Angular Router.

## Stack

- Angular 22 (standalone, signals), TypeScript em `strict`, Tailwind CSS 4.
- CSS puro nos componentes, sem SCSS: o estilo vem de classes utilitárias do Tailwind.
  Arquivo de estilo próprio só quando o Tailwind não resolve.
- Tailwind 4 entra por PostCSS (`@tailwindcss/postcss` em `.postcssrc.json`) e
  `@import "tailwindcss";` em `src/styles.css`. Sem `tailwind.config.js`: tema, cores e
  tokens são declarados em `@theme` dentro do próprio CSS.
- `endpoint` da API lido em runtime de `public/config.json`, para trocar ambiente sem rebuild.

## Comandos

```
cd frontend
npx ng build       # build de produção, é a validação que vale
npm start          # dev server
```

## Estrutura de pastas — `src/app`

- `core/` — serviços singleton (autenticação, config, abas), interceptors HTTP, guardas.
- `layout/` — shell da aplicação, barra de abas, menu, cabeçalho.
- `ui/` — componentes de interface reutilizáveis e sem regra de negócio, um por pasta
  (`ui-text-input/`, `ui-select/`, `ui-table/`, `ui-modal/`, `ui-dialog/`, `ui-toast/`).
- `shared/` — pipes, diretivas e utilitários.
- `features/<feature>/` — a aba da feature, mais `components/`, `services/`, `models/`.
  Só pastas, nunca arquivo solto ao lado de pasta.
- Uma feature não importa de outra feature. O compartilhado sobe para `ui/`, `shared/`
  ou `core/`.

## Navegação por abas (sem rotas)

- Um serviço em `core/` guarda as abas abertas e a ativa em signals; o shell renderiza a
  aba ativa com `@switch` ou `@defer`.
- Componente de aba é carregado sob demanda com `@defer` ou `import()` dinâmico, para o
  bundle inicial não levar todas as features.
- A aba guarda o próprio estado enquanto estiver aberta; fechar a aba descarta o estado.

## TypeScript

- Type checking estrito. Preferir inferência quando o tipo é óbvio.
- Nunca `any`; usar `unknown` quando o tipo é incerto.
- Modelo de dado como `interface` ou `type`, espelhando o DTO do backend.

## Angular

- Sempre componentes standalone. NÃO escrever `standalone: true`: é o padrão desde a v20.
- NÃO declarar `changeDetection: OnPush`: é o padrão na v22.
- Estado em signals; `computed()` para estado derivado; `linkedSignal()` quando o estado
  deriva de várias fontes reativas que precisam ficar sincronizadas.
- `input()` e `output()` em vez dos decoradores; `model()` para two-way `[(prop)]`.
- `inject()` em vez de injeção por construtor.
- `@Service` para novo serviço singleton, em vez de `@Injectable({providedIn: 'root'})`.
- Host binding dentro do objeto `host` do decorador, nunca `@HostBinding`/`@HostListener`.
- `NgOptimizedImage` para imagem estática (não funciona com base64 inline).
- Componente pequeno, com uma responsabilidade. Template inline quando é curto; quando é
  externo, caminho relativo ao arquivo TS.

## Templates

- Control flow nativo (`@if`, `@for`, `@switch`), nunca `*ngIf`, `*ngFor`, `*ngSwitch`.
- `@for` sempre com `track`.
- Não importar `CommonModule`: importar só a diretiva ou pipe que o template usa
  (`DatePipe`, `AsyncPipe`).
- Binding de `class` e `style`, nunca `ngClass` nem `ngStyle`.
- Template sem lógica complexa: cálculo vai para `computed()` no componente.
- Não assumir globais como `new Date()` disponíveis no template.

## Formulários

- Signal Forms (`@angular/forms/signals`) para formulário novo: estado em signals, acesso
  tipado aos campos e validação por schema. São estáveis na v22.
- Onde Signal Forms não servir, Reactive Forms. Nunca Template-driven.
- Validação no cliente é conveniência; a regra de verdade está no backend.

## HTTP e serviços

- `HttpClient` com `provideHttpClient(withInterceptors(...))`.
- Serviço da feature concentra as chamadas HTTP e devolve o modelo tipado; componente não
  monta URL.
- Interceptor em `core/` cuida do token JWT, do prefixo da API e do tratamento de erro.
- Mensagem de erro vinda do backend é exibida como está (já vem em pt-br com `!`).
- Nunca `window.alert`, `window.confirm` ou `window.prompt`: usar os componentes de diálogo
  e toast de `ui/`.

## Acessibilidade

- Precisa passar nos checks do AXE e atender o mínimo WCAG AA: contraste, gestão de foco
  e atributos ARIA.
- Todo controle de formulário tem label associado; ação só por ícone tem `aria-label`.
- Modal prende o foco e fecha com `Esc`.

## Convenções

- Arquivo e seletor em kebab-case (`cliente-lista`), classe em PascalCase.
- Imports em ordem alfabética: pacotes primeiro, relativos depois, pelo caminho do módulo,
  case-sensitive.
- Sem comentários em TS, HTML e CSS.
- Texto de UI em pt-br.
- Z-index por token CSS (`--z-modal`, `--z-dialog`, `--z-toast`), nunca número solto.
