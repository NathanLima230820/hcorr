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
- Aba com `fixa: true` no catálogo (hoje só o Início) fica sempre à esquerda, não tem `×`, não
  fecha e não aparece no menu lateral. Ela abre no login e só sai no logout (`fecharTodas`).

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
- Percentual: mesma ideia, com `shared/formatadores/percentual.ts` (até 6 dígitos, 1.000,00).
- Valor em dinheiro: campo texto com `inputmode="numeric"` (a máscara trabalha só com dígitos) e máscara de `shared/formatadores/moeda.ts`
  (`mascararMoeda` ao digitar, `numeroDaMoeda` ao enviar, `textoDaMoeda` ao exibir). O backend
  recebe número com 2 casas, nunca o texto "1.677,89".

## HTTP e serviços

- `HttpClient` com `provideHttpClient(withInterceptors(...))`.
- Serviço da feature concentra as chamadas HTTP e devolve o modelo tipado; componente não
  monta URL.
- Interceptor em `core/` cuida do token JWT, do prefixo da API e do tratamento de erro.
- Mensagem de erro vinda do backend é exibida como está (já vem em pt-br com `!`).
- Nunca `window.alert`, `window.confirm` ou `window.prompt`: usar os componentes de diálogo
  e toast de `ui/`.
- **Toda gravação que deu certo avisa por toast**: `ServicoDeAvisos.sucesso(...)`
  (`core/avisos`), com "<Registro> salvo com sucesso!" no cadastro e "<Registro> excluído com
  sucesso!" na listagem, concordando em gênero ("Operadora salva"). Erro de tela continua no
  alerta dentro da própria tela; `ServicoDeAvisos.erro` fica para erro sem lugar na tela.
- O toast (`ui/ui-toast`) fica no meio, embaixo, some em 5 s, fecha no `×`, empilha até 5 (o
  mais velho sai) e pausa a contagem com mouse ou foco em cima (WCAG 2.2.1). Vive no shell
  (`app.html`), fora do `@if` do login.

## Tela de listagem — padrão de todas as telas

- **Sem título na tela.** A aba já mostra o nome da feature; repetir é ruído.
- **Cores só por token** (`src/styles.css`): `fundo`, `superficie`, `superficie-suave`,
  `superficie-hover`, `borda`, `borda-suave`, `borda-forte`, `texto`, `texto-medio`,
  `texto-suave`, `texto-apagado`, `primario`, `destaque`, `destaque-texto`, `erro*`,
  `sucesso*`, `alerta*`. Nunca `white`, `slate-*`, `red-*`, `emerald-*` ou `amber-*` direto: o
  modo escuro troca o valor do token em `:root.dark`, e cor fixa fica clara no escuro.
- Fixos de propósito, iguais nos dois temas: botão principal (`bg-sky-700`, `hover:bg-sky-800`,
  `text-white`), botão destrutivo (`bg-red-700`), contorno de foco (`outline-sky-600`), fundo do
  modal (`bg-slate-900/50`) e a bolinha branca do interruptor.
- Tema: `ServicoDeTema` (`core/tema`) segue o sistema até a pessoa escolher, salva em
  `localStorage` (`hcorr.tema`) e põe a classe `dark` no `<html>`. A variante `dark:` também
  existe (`@custom-variant`), mas token novo é preferível a `dark:` espalhado.
- **Raio padrão**: todo bloco (cartão, filtros, grid, alerta, modal, painel, menu) usa
  `rounded-lg` (8 px). Só peça pequena (campo, botão, checkbox, badge) fica em `rounded` (4 px).
- **Sombra padrão**: todo bloco branco que flutua na página (menu, filtros, grid, cadastros,
  login) usa `shadow-sm`, igual ao menu. O que fica por cima da página (painel do usuário,
  modal, diálogo, toast) usa `shadow-lg`. Bloco dentro de outro bloco não tem sombra.
- A tela são **dois blocos brancos** (`rounded-lg border border-slate-200 bg-white`) sobre o fundo
  cinza, separados por `gap-3`: o cabeçalho de filtros e a grid. Nada flutuando no fundo.
- O cabeçalho tem os controles **nesta ordem**: botão **Novo**, campo de **busca**, checkbox
  **Apenas ativos** e botão **Atualizar**.
- O campo de busca **ocupa todo o espaço livre** (`min-w-0 flex-1`), empurrando o checkbox e o
  Atualizar para o fim do bloco. Os demais controles levam `shrink-0`, e a linha não quebra:
  quem encolhe é o campo de busca.
- **Não existe botão de pesquisar.** A busca dispara com `Enter` no campo, por
  `(keydown.enter)`, e pelo botão Atualizar. Não usar `<form>` só para isso: submissão
  implícita sem botão de submit varia entre navegadores.
- **Apenas ativos vem marcado por padrão**, então a listagem abre filtrada; os inativos aparecem
  ao desmarcar.
- O campo de busca tem `label` associado com `sr-only`, e o `placeholder` indica os campos
  pesquisáveis ("Nome, login ou CPF").
- Busca nova, troca de filtro e Atualizar voltam para a página 0 e zeram a lista. Quem acumula as
  páginas é a tela, não a grid.
- Filtro não é formulário de dados: usar signals com `(input)` e `(change)` tipados, não
  Signal Forms. Signal Forms fica para as telas de cadastro.

## Grid

- O bloco da grid desce até o fim da área e termina no mesmo pixel que o menu: o host do
  `ui-table` é `block h-full`, e a aba ativa estica o componente (`*:block *:h-full` na
  `section` do `app.html`). O contador e o "Carregar mais" ficam dentro do bloco, numa barra
  com `border-t`.
- Toda listagem usa o `ui-table`, com rolagem infinita: carrega 100 registros por vez e busca os
  100 seguintes ao chegar no fim da rolagem. Só nesse sentido: não há voltar página nem número
  de página.
- O gatilho é `IntersectionObserver` num elemento sentinela ao fim da lista, nunca evento de
  `scroll`.
- Junto do carregamento automático existe um botão "Carregar mais" visível e alcançável por
  teclado, porque rolagem infinita sozinha não atende WCAG AA.
- Não dispara nova busca enquanto a anterior não terminou, e para quando a última página chegou.
- **Cada ação é uma coluna própria, com cabeçalho próprio** (`Editar`, `Excluir`), declarada
  em `acoes` com `icone`, `rotulo` (vira `aria-label`), `dica` (vira `title`) e
  `tom`. Nunca juntar as ações numa coluna só.
- Ação na grid é **botão só com ícone**: sempre com `aria-label` descrevendo o registro
  ("Excluir Mariana Souza") e `title` com o verbo.
- Coluna de booleano é **ícone**, não texto: check verde para sim, X vermelho para não. A coluna
  declara `icone` e mantém `texto`, que vira o nome acessível lido pelo leitor de tela.
- Coluna devolve o conteúdo por função (`texto`, `icone`), **nunca HTML em string**. Injetar
  HTML exigiria `bypassSecurityTrustHtml`, que desliga a sanitização do Angular e abre XSS no
  dia em que um dado do registro entrar no template.
- Confirmação de exclusão sempre pelo `ui-dialog` com `destrutivo`, nunca `window.confirm`.

## Ícones

- Todo ícone vem do `ui/ui-icone/`, com nome em pt-br (`editar`, `excluir`, `sim`, `nao`,
  `novo`, `atualizar`) e `tom` (`herdado`, `neutro`, `primario`, `sucesso`, `perigo`).
- O tom padrão é **`herdado`**: o componente não aplica classe de cor e o SVG do Font Awesome,
  que usa `fill: currentColor`, assume a cor do elemento pai. Ícone dentro de botão colorido
  **não leva `tom`** — fica branco no botão azul e cinza no botão claro sozinho. Usar `tom`
  explícito só quando a cor do ícone carrega significado, como na coluna de booleano.
- **Só o `ui-icone` importa Font Awesome.** Nenhum outro arquivo importa
  `@fortawesome/*`: assim trocar a biblioteca custa um arquivo. Ícone novo entra no mapa
  `DEFINICOES` desse componente.
- Ícone decorativo (dentro de botão que já tem `aria-label`) sai com `aria-hidden`. Ícone que
  carrega significado recebe `rotulo`, e o componente aplica `role="img"` com `aria-label`.

## Permissões na tela

- O backend é a autoridade. A tela só esconde o que a pessoa não pode fazer, lendo
  `ServicoDePermissoes.pode(menu, operacao)` (`core/permissoes`), alimentado pelo login.
- Toda aba de feature declara `menu` no `catalogo-de-abas`. O menu lateral mostra só quem tem
  `ACESSO`; "Início" não tem menu.
- Listagem: botão Novo só com `INCLUSAO`. As ações da grid saem de `acoesPorPermissao`
  (`shared/listagem`): `ALTERACAO` → coluna Editar; só `LEITURA` → coluna Visualizar (ícone
  `visualizar`); `EXCLUSAO` → coluna Excluir.
- Cadastro: `podeSalvar` é `INCLUSAO` no novo e `ALTERACAO` na edição. Sem ele, os campos ficam
  dentro de um `<fieldset [disabled]>`, o título vira "Visualizar ...", o Salvar some e o
  Cancelar vira "Fechar". O `enviar` também confere, por garantia.
- Nos testes, `ServicoDePermissoes` é trocado por um objeto com `pode`, via `providers`.

## Troca de senha e usuário de vendedor

- `Sessao.trocarSenha` vem do login. Com ela ligada, o shell mostra o modal `troca-de-senha`
  (`layout/`) na frente de tudo: `fechavel=false`, sem `×`, sem Cancelar, Esc não fecha, só
  "Gravar". Ao gravar, `ServicoDeAutenticacao.trocarSenha` tira a pendência da sessão.
- Tela de parâmetros é um bloco só, sem listagem: carrega no `ngOnInit` e salva no mesmo lugar.
- Usuário de vendedor (`UsuarioEdicao.vendedor`) abre com um modal de aviso, campos travados e
  só o botão "Redefinir senha", confirmado pelo `ui-dialog`.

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
- Z-index por token CSS (`--z-popover`, `--z-modal`, `--z-dialog`, `--z-toast`), nunca número
  solto.
