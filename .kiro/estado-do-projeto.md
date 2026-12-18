# HCorr — estado do projeto

Última atualização: 17/12/2026, ao fim da Task 37 (site do vendedor).

## Onde paramos

| # | Task | Status |
|---|---|---|
| 1 a 10 | Steering, scaffolds, erros, CORS, JWT, abas, login, reautenticação | concluídas |
| 2 | `.gitignore`, `README.md`, repositório no GitHub | concluída |
| 11 | Backend de usuários: CPF, CRUD completo, guardas de exclusão | concluída |
| 12 | `ui-table` com rolagem infinita, `ui-dialog`, abas com parâmetro, steering | concluída |
| 13 | Feature de usuários no frontend: listagem, cadastro e edição | concluída |
| 14 | Padrão visual de listagem, ícones e grid com colunas de ação | concluída |
| 15 | Backend de operadoras: tabela, CRUD completo e endpoint de seleção | concluída |
| 16 | Frontend de operadoras: listagem e cadastro | concluída |
| 17 | Backend de planos: tabela com `operadora_id`, FK, índice e guarda de exclusão | concluída |
| 18 | Frontend de planos: listagem e cadastro com combo de operadora | concluída |
| 19 | Acomodação do plano (enfermaria ou apartamento): banco, backend, cadastro e grid | concluída |
| 20 | Máscara de CPF e CNPJ nas telas de cadastro, enquanto digita | concluída |
| 21.1 | Perfis: migration `V6`, entidades, enum `Menu`, perfil Administrador | concluída |
| 21.2 | Perfis: CRUD no backend com guardas | concluída |
| 21.3 | Usuário com perfil no backend | concluída |
| 21.4 | Aplicar permissões em todos os endpoints | concluída |
| 21.5 | Frontend: sessão com permissões e menu lateral filtrado | concluída |
| 21.6 | Frontend: tela de perfis (listagem e cadastro com checkboxes) | concluída |
| 21.7 | Frontend: combo de perfil no cadastro de usuário | concluída |
| 21.8 | Frontend: botões e cadastro só leitura por permissão, em todas as telas | concluída |
| 21.9 | Validação, steering e estado | concluída |
| 22.1 | Migration `V7`: perfil "Sem acesso" e usuários comuns fora do Administrador | concluída |
| 22.2 | Validação e estado | concluída |
| 23.1 | Cadastro de perfil: checkbox no cabeçalho de cada coluna de permissão | concluída |
| 23.2 | Validação e estado | concluída |
| 24.1 | Aba Início fixa, sem fechar, fora do menu lateral | concluída |
| 24.2 | Login devolve `perfilAcessoNome` | concluída |
| 24.3 | Menu do usuário: botão de boneco com painel (nome, perfil, versão, Sair) | concluída |
| 24.4 | Validação e estado | concluída |
| 25.1 | API: cabeçalho `X-Versao-Api` em toda resposta, exposto no CORS | concluída |
| 25.2 | Tela: versão e `apiMinima` no `package.json`, comparação semver | concluída |
| 25.3 | Checagem ao abrir e a cada resposta, com tela de bloqueio | concluída |
| 25.4 | Painel do usuário com versão da tela e da API | concluída |
| 25.5 | CHANGELOGs, regra e ritual no steering, seção no README | concluída |
| 25.6 | Validação e estado | concluída |
| 26.1 | Toast: `ui/ui-toast` e `ServicoDeAvisos` no shell | concluída |
| 26.2 | Aviso de sucesso ao salvar (4 cadastros) e ao excluir (4 listagens) | concluída |
| 26.3 | Validação, steering e estado | concluída |
| 27.1 | Shell novo: cabeçalho e abas na largura toda, menu e conteúdo abaixo | concluída |
| 27.2 | Menu flutuante (cartão) e destaque do item da aba ativa | concluída |
| 27.3 | Validação e estado | concluída |
| 28.1 | Raio padrão: blocos em `rounded-lg`, campos e botões em `rounded` | concluída |
| 28.2 | Contador e "Carregar mais" dentro do bloco da grid, grid até o fim da área | concluída |
| 28.3 | Validação e estado | concluída |
| 29.1 | Sombra padrão: `shadow-sm` nos filtros das 4 listagens e na grid, igual ao menu | concluída |
| 29.2 | Validação, steering e estado | concluída |
| 30.1 | Tokens de cor e `ServicoDeTema` | concluída |
| 30.2 | Todas as telas com tokens no lugar das cores fixas | concluída |
| 30.3 | Interruptor "Modo escuro" no painel do usuário | concluída |
| 30.4 | Validação, contraste, steering e estado | concluída |
| 31.1 | Clientes: `V8`, menu `CLIENTES`, CRUD com validação por tipo | concluída |
| 31.2 | Busca de CEP pelo backend (ViaCEP) | concluída |
| 31.3 | Listagem de clientes | concluída |
| 31.4 | Cadastro de cliente PF/PJ com máscaras e CEP | concluída |
| 31.5 | Validação, steering, README e estado | concluída |
| 32.1 | Acomodação Ambulatorial no plano: `V9`, enum, cadastro e grid | concluída |
| 33.1 | Tabela de preço: `V10`, entidades, menu `TABELAS_PRECO` | concluída |
| 33.2 | Backend: CRUD com faixas, valores e guarda de exclusão de plano | concluída |
| 33.3 | Frontend: listagem de tabelas de preço | concluída |
| 33.4 | Frontend: cadastro com faixas editáveis e máscara de moeda | concluída |
| 33.5 | Validação, steering e estado | concluída |
| 34.1 | Backend: Parâmetros gerais (`V11`, menu `PARAMETROS_GERAIS`, senha padrão em hash) | concluída |
| 34.2 | Backend: troca obrigatória de senha (`V12`, login, endpoint, bloqueio) | concluída |
| 34.3 | Frontend: tela de Parâmetros gerais | concluída |
| 34.4 | Frontend: modal de troca de senha só com "Gravar" | concluída |
| 35.1 | Backend: bancos (`V13`, menu `BANCOS`, combo, trava de exclusão) | concluída |
| 35.2 | Frontend: listagem e cadastro de bancos | concluída |
| 36.1 | Backend: vendedores (`V14`, usuário gerado, login automático, HCorr barra o vendedor) | concluída |
| 36.2 | Backend: usuários com trava de vendedor e "redefinir senha" | concluída |
| 36.3 | Frontend: listagem e cadastro de vendedores | concluída |
| 36.4 | Frontend: aviso em modal e "Redefinir senha" na tela de usuários | concluída |
| 36.5 | Validação, steering, estado e meta "Site do vendedor" | concluída |
| 37.1 | Backend: login do portal, `PORTAL:VENDEDOR`, CORS do site, Meus dados | concluída |
| 37.2 | Backend: `V15` (`cliente.vendedor_id`), clientes do portal só do vendedor | concluída |
| 37.3 | Site: projeto `site-vendedor/`, login, troca no primeiro acesso, menu | concluída |
| 37.4 | Site: listagem e cadastro de clientes | concluída |
| 37.5 | Site: Meus dados com edição | concluída |
| 37.6 | HCorr: "Cadastrado por" no cliente | concluída |
| 37.7 | Validação, steering `site-vendedor.md`, README, estado e CHANGELOG | concluída |
| 38.1 | Site: ícone e painel do usuário (Meus dados, modo escuro, Sair); menu só com Clientes | concluída |
| 39.1 | HCorr: CEP novo troca logradouro, bairro, cidade e UF; mantém número e complemento | concluída |
| 39.2 | Site: a mesma regra do CEP no cadastro de cliente | concluída |
| 40.1 | Backend: tabela de comissão (`V16`, menu `TABELAS_COMISSAO`, trava de exclusão) | concluída |
| 40.2 | Frontend: listagem e cadastro de tabelas de comissão, máscara de percentual | concluída |
| 40.3 | Backend: vínculos do vendedor (`V17`, `/planos/selecao`, `/tabelas-comissao/selecao`) | concluída |
| 40.4 | Frontend: bloco "Comissões" no cadastro de vendedor | concluída |
| 40.5 | Validação, steering, estado e "Repasse de vendas" no roteiro | concluída |

Testes hoje: **302 no backend, 332 no frontend, 108 no site do vendedor**.

### O que a Task 30 entregou

- `styles.css`: variáveis `--hc-*` em `:root` (claro) e `:root.dark` (escuro), expostas como
  cores do Tailwind por `@theme inline` (`bg-superficie`, `text-texto`...). `color-scheme`
  troca junto, para campos nativos, select e barra de rolagem acompanharem.
- Troca mecânica das classes de cor em 21 arquivos (html e ts, fora os specs). Sobraram só os
  fixos de propósito (botão principal, destrutivo, foco, fundo do modal).
- `core/tema/servico-de-tema.ts`: `tema`, `escuro`, `alternar`, `escolher`. Segue
  `prefers-color-scheme` até haver escolha; vale também no login. O `App` instancia o serviço no
  construtor.
- Interruptor no painel do usuário: `role="switch"`, `aria-checked`, rótulo por
  `aria-labelledby`, sem animação com `prefers-reduced-motion`.
- Contraste no escuro conferido nos pares principais (texto, texto suave, erro, sucesso,
  alerta, destaque, primário): todos acima de 4,5:1. A `borda-forte` do escuro foi para
  `slate-500` para a borda dos campos passar de 3:1.
- Corrigido em 16/12/2026, a pedido do usuário: no claro, `--hc-borda-forte` foi de
  `slate-300` (1,5:1 no branco) para `slate-500` (4,8:1), atendendo o WCAG 1.4.11.

### O que a Task 28 entregou

- Blocos que estavam em `rounded` (filtros das 4 listagens, tabela de permissões, alertas de
  erro em listagens, cadastros, login e reautenticação, aviso de expiração e a grid) foram
  para `rounded-lg`. Campos, botões e checkboxes ficaram em `rounded`.
- `ui-table`: um único bloco branco `overflow-hidden rounded-lg` com a área de rolagem e, no
  fim, a barra do contador e do "Carregar mais" (`border-t`). Host `block h-full`.
- `app.html`: a `section` de cada aba tem `*:block *:h-full`, para o componente da aba (host
  inline por padrão) ocupar a altura toda. Sem isso o `h-full` interno não resolvia.
- Versão segue a proposta do commit pendente: **tela 1.2.0**.

### O que a Task 27 entregou

- `app.html`: coluna com cabeçalho, barra de abas e, embaixo, uma linha com `gap-4 p-4` para o
  menu e o `main` (que rola sozinho). O HCorr saiu do menu e foi para a esquerda do cabeçalho
  (`mr-auto`).
- Menu lateral: `aside` com `rounded-lg border shadow-sm`, host `flex shrink-0` para ocupar a
  altura toda. O item da aba ativa ganha `bg-sky-50`, `text-sky-800` e `aria-current="page"`;
  aba de edição (`usuarios-editar-7`) acende o item dela pelo prefixo do id.
- Versão: soma ao toast. Proposta para o próximo commit segue **tela 1.2.0 (MINOR)**, API
  1.1.0 sem mudança.

### O que a Task 26 entregou

- `ui/ui-toast` (`aviso.ts`, `ui-toast.ts/html`): cada aviso conta os próprios 5 s; mouse ou
  foco em cima pausa e retoma do ponto em que parou. Região `aria-live="polite"`; sucesso com
  `role="status"`, erro com `role="alert"`.
- `core/avisos/servico-de-avisos.ts`: `sucesso`, `erro`, `fechar`, fila de até 5.
- Usado nos 4 cadastros (salvar) e nas 4 listagens (excluir).
- O teste do painel do usuário foi ajustado para os rótulos "Versão Sistema" e "Versão API",
  que o usuário trocou antes do commit `bc71049`. O teste antigo procurava "Tela" e falhava.
- Versão proposta para o próximo commit: **tela 1.2.0 (MINOR)**, API sem mudança (1.1.0),
  `apiMinima` sem mudança (1.1.0). Aplicar só depois do aval do usuário, pelo ritual.

Versões publicadas no git:

| Commit | API | Tela | `apiMinima` |
|---|---|---|---|
| `480dd91` (até a Task 23) | 1.0.0 | 1.0.0 | 1.0.0 |
| `bc71049` (Tasks 24 e 25) | 1.1.0 | 1.1.0 | 1.1.0 |
| `2d32578` (Tasks 26 a 30) | 1.1.0 | 1.2.0 | 1.1.0 |
| `8db97c2` (Task 31 e borda) | 1.2.0 | 1.3.0 | 1.2.0 |
| `324df8b` (Tasks 32 e 33) | 1.3.0 | 1.4.0 | 1.3.0 |
| `fc79866` (Tasks 34 a 39; site do vendedor 1.0.0) | 1.4.0 | 1.5.0 | 1.4.0 |

Tags: `api-v1.0.0` e `front-v1.0.0` em `480dd91`, `api-v1.1.0` e `front-v1.1.0` em
`bc71049`, `front-v1.2.0` em `2d32578` (movida pelo usuário em 10/12/2026, depois de ter sido
criada antes do commit).

Ainda sem tags `api-v*` e `front-v*` no repositório: são comando do usuário.

### Roteiro combinado em 10/12/2026 (ordem do usuário)

| # | Item | Observação |
|---|---|---|
| 1 | Toast de sucesso | concluído (Task 26) |
| 2 | Mudanças visuais | concluído (Tasks 27 a 30, com modo escuro) |
| 3 | Clientes | concluído (Task 31); dependentes ficaram para Propostas |
| 4 | Tabela de preços | concluído (Tasks 32 e 33): faixas editáveis por tabela, sem contratação nem coparticipação |
| 5 | Vendedores | concluído (Tasks 34 a 36): parâmetros gerais, troca obrigatória de senha, bancos e vendedores com usuário gerado |
| 6 | Tabelas de comissão | concluído (Task 40): percentuais por parcela (1ª, 2ª... e vitalício) e vínculo vendedor + plano → tabela |
| 7 | Propostas | cliente, plano, vidas, valor, situação, vendedor |
| 7.1 | Repasse de vendas | módulo novo (pedido do usuário em 17/12): usa as parcelas pagas das propostas e os vínculos de comissão do vendedor para calcular o que a corretora e o vendedor recebem |
| 8 | Painel do Início | números do mês |
| 9 | Site do vendedor | versão 1 feita (Task 37): clientes do próprio vendedor e Meus dados; depois entram propostas e comissões dele |

Vendedores subiu para antes das comissões (decisão do usuário em 10/12): a comissão
corretora → vendedor e a proposta precisam saber quem é o vendedor.

### O que a Task 25 entregou

- `shared/config/FiltroDeVersao` (`@Order(HIGHEST_PRECEDENCE)`) põe `X-Versao-Api` antes da
  cadeia, então vale até no 401 e no 403. `setExposedHeaders` no CORS, senão o navegador
  esconde o cabeçalho do JavaScript.
- `tsconfig.json` com `resolveJsonModule`; `core/sistema/servico-de-versao.ts` importa
  `version` e `hcorr` do `package.json`. O bundle leva só os valores, não as dependências.
- `core/sistema/semver.ts` (`lerSemver`, `compararSemver`, `apiAtende`). Versão que não dá
  para ler não bloqueia.
- `interceptorDeVersao` entre o `interceptorDeErro` e o `interceptorDeReautenticacao`: na
  volta ele vê a resposta crua (com cabeçalho) e repassa sem mexer. O de reautenticação segue
  o último.
- `App` chama `carregar()` no construtor (antes do login) e troca tudo por
  `layout/versao-incompativel` quando `incompativel()`.
- Testes não fixam número de versão: comparam com o que vem do `package.json`, para não
  quebrarem a cada versão nova.
- Ritual do commit gravado em `.kiro/steering/hcorr.md`, seção "Versionamento".

### O que a Task 24 entregou

- `DefinicaoDeAba.fixa` e `Aba.fixa`. O `ServicoDeAbas` põe a aba fixa antes das comuns e o
  `fechar` a ignora. A barra não mostra `×` nela, e o menu lateral a esconde.
- O cabeçalho virou um botão redondo com o ícone `usuario` (`aria-label` "Dados do usuário",
  `aria-expanded`). O clique abre `#painel-do-usuario` (`role="dialog"`) com usuário, perfil,
  versão e Sair. Fecha com `Esc` (o foco volta ao botão), com clique fora e com o próprio
  botão. Ao abrir, o foco vai para o Sair. O aviso de expiração segue no cabeçalho.
- `core/sistema/servico-de-versao.ts` lê `versao` de `/status` uma vez só e guarda num signal.
  Falha vira "indisponível". Token novo `--z-popover` em `styles.css`.
- `LoginResponse` ganhou `perfilAcessoNome`, que vai na sessão do frontend. A reautenticação
  atualiza o valor junto.

### Controle de versão (revisar depois, pedido do usuário)

- Hoje: `pom.xml` `1.0.0` → `hcorr.versao: '@project.version@'` (filtro do Maven no build) →
  `ServicoDeStatus` → `GET /status` → Início e painel do usuário. Ninguém sobe o número, e ele
  não diz qual build roda. O `frontend/package.json` está em `0.0.0` e não é usado.
- O "Perfil: dev" do Início é o perfil do Spring, não o de acesso: pode confundir.
- Proposta guardada: versão por entrega (subir o `pom.xml` e criar tag git) mais commit e data
  no build (`git-commit-id` + `build-info` do Spring), por exemplo `1.1.0 (a1b2c3d, 10/12/2026)`.

### O que a Task 23 entregou

- No cadastro de perfil, cada coluna (Leitura, Inclusão, Alteração, Exclusão) tem um checkbox
  no cabeçalho, com `id` `coluna-<operacao>` e `aria-label` "<Coluna> em todos os menus".
- O estado vem do `computed` `resumoDasColunas`: todas marcadas → marcado; algumas →
  `indeterminate`; nenhuma → vazio. O clique usa o `checked` nativo depois do clique, então
  meio marcado ou vazio marca todas, e marcado desmarca todas.
- Fica dentro do `fieldset` do formulário, então trava junto na tela só leitura.
- Só frontend. Backend sem mudança.

### O que a Task 22 corrigiu

- **Erro da `V6`**: o `UPDATE` pôs todos os usuários existentes no Administrador, e só o `admin`
  devia estar lá. Na base de dev, `afarias` e `nlima` ficaram sem poder trocar de perfil nem
  ser excluídos.
- A `V6` já tinha rodado, então a correção é a `V7`: cria o perfil "Sem acesso" (ativo, os 4
  menus desmarcados) e move para ele todo usuário com login diferente de `admin`.
- A `V7` usa o login `admin` fixo. Se `HCORR_ADMIN_LOGIN` mudar, o admin real também iria para
  "Sem acesso".
- O teste cobre o perfil criado pela `V7`. O `UPDATE` não tem teste automático: no banco de
  teste a migration roda antes de existir usuário.
- Lição: migration que mexe em dado existente precisa de filtro explícito e de conferência
  contra a base de dev antes de entregar.

### O que a Task 21 entregou

- Backend: `common/entity` ganhou `Menu`, `PerfilAcesso` e `PerfilAcessoPermissao`;
  `common/repository/PerfilAcessoRepository`. Feature `features/perfisacesso` em
  `/perfis-acesso`. `shared/security/FonteDeAutoridades` (interface) implementada por
  `FonteDeAutoridadesDoBanco` em `features/autenticacao`, com `AutoridadesDoPerfil` montando as
  autoridades. O login devolve `permissoes`.
- Guardas novas: usuário do Administrador não pode ser excluído nem inativado; ninguém entra no
  Administrador pela tela; perfil inativo não entra em usuário novo nem em troca de perfil;
  perfil com usuário não pode ser excluído; nome de perfil único sem diferença de maiúsculas.
- Edição de usuário devolve `administrador`, `perfilAcessoId` e `perfilAcessoNome` (os dois
  últimos nulos para o admin). O admin não vê combo de perfil nem o checkbox Ativo.
- Frontend: `core/permissoes` (`Menu`, `Operacao`, `MENUS`, `ServicoDePermissoes`),
  `shared/listagem/acoes-por-permissao`, ícone `visualizar` (olho), feature
  `features/perfis-acesso` com a tabela de 16 checkboxes, e as quatro telas com permissão.
- **`@WebMvcTest` não aplica `@PreAuthorize`**: os testes de controller seguem com
  `@WithMockUser` simples, e quem prova o 403 é `PermissaoIntegracaoTest`.
- **Script PowerShell longo foi barrado por uma regra de segurança do Kiro Crew** (falso positivo
  de git/ssh). Edição em lote passou a ser feita arquivo a arquivo pelo editor.

### Task 21 — perfis de acesso (desenho e decisões)

Pedido do usuário: tela padrão de perfis com nome e uma tabela (menu + checkboxes Leitura,
Inclusão, Alteração, Exclusão), perfil no cadastro de usuário, e validação em todos os menus.

| Permissão | Menu e grid | Abrir edição | Salvar edição | Abrir novo | Excluir |
|---|---|---|---|---|---|
| Leitura | sim | sim, só com "Fechar" | não | não | não |
| Inclusão | sim | não | não | sim | não |
| Alteração | sim | sim | sim | não | não |
| Exclusão | sim | não | não | não | sim |

Desenho proposto:

- **Menus fixos no código**, `enum Menu` em `common/entity` (`OPERADORAS`, `PLANOS`, `USUARIOS`,
  `PERFIS_ACESSO`). Todo menu novo já exige código, então tabela de menus não traz ganho.
  Gravado como `VARCHAR`, igual à `Acomodacao`. "Início" não tem permissão.
- **Tabelas** (`V6`): `perfil_acesso` (id, nome único, ativo, administrador) e `perfil_acesso_permissao`
  (perfil, menu, quatro `BOOLEAN`, único por perfil + menu). `usuario.perfil_acesso_id` com FK.
  Um perfil por usuário.
- **Perfil Administrador** criado pela própria migration, com tudo marcado, e todos os
  usuários atuais ligados a ele. Não pode ser alterado nem excluído: é a trava contra todo
  mundo perder acesso, como a guarda do último usuário ativo.
- **Backend é a autoridade.** O `FiltroJwt` lê do banco, a cada requisição, o usuário e as
  permissões do perfil, numa consulta com `join fetch`. Mudar um perfil vale na hora, e de
  quebra resolve a pendência do usuário inativo que seguia logado por 8h. Se pesar, entra
  cache depois.
- Autoridades no formato `MENU:OPERACAO` (`PLANOS:INCLUSAO`), mais `MENU:ACESSO` quando
  qualquer uma das quatro está marcada. `@EnableMethodSecurity` + `@PreAuthorize` em cada
  método: `listar` → `ACESSO`, `editar` → `LEITURA` ou `ALTERACAO`, `criar` → `INCLUSAO`,
  `atualizar` → `ALTERACAO`, `excluir` → `EXCLUSAO`. O 403 já volta com "Você não tem
  permissão para esta operação!".
- Endpoints de seleção (`/operadoras/selecao`, `/perfis-acesso/selecao`) liberados para quem
  tem acesso à tela que usa o combo.
- **Frontend só esconde.** O login devolve as permissões; um serviço em `core/` responde
  `pode(menu, operacao)`. Menu lateral filtra, Novo/Editar/Excluir somem conforme a
  permissão, e a edição sem Alteração abre com os campos desabilitados e só "Fechar".
- Tabela de checkboxes do cadastro de perfil: tabela HTML própria no componente, com o mesmo
  visual do `ui-table`. O `ui-table` só mostra texto e ícone, e virar editável não compensa.

Decisões do usuário (09/12/2026):

- **Perfil inativo**: some do combo e o usuário ligado a ele perde os acessos (fica só Início).
- **`usuario.perfil_acesso_id` obrigatório também no banco.** Forma portável: `ADD COLUMN
  perfil_acesso_id BIGINT DEFAULT 0 NOT NULL`, `UPDATE` para o Administrador, e só então a FK.
  O default 0 fica, mas a FK recusa qualquer insert que dependa dele. Tirar o default exigiria
  sintaxe de cada banco.
- **Perfil Administrador oculto**: criado pela `V6`, ligado ao usuário admin (e a todos os
  usuários que já existem). Não aparece na listagem, no combo nem em `editar` (404). Não pode
  ser alterado nem excluído.
- **Administrador vale para todos os menus pela coluna `administrador BOOLEAN`**, não por
  linhas em `perfil_acesso_permissao`. O filtro dá todas as autoridades a esse perfil, então
  menu novo entra nele sem migration.
- No cadastro de usuário, quem está no Administrador não mostra o combo de perfil e mantém o
  perfil ao salvar. Ninguém pode ser colocado no Administrador pela tela (400).
- Aprovado em 10/12: usuário do Administrador não pode ser excluído nem inativado.
- Aprovado em 10/12: permissão lida do banco a cada requisição.

### O que a Task 20 entregou

- `shared/formatadores/mascara.ts` com `mascarar`, base de `mascararCpf` (em `cpf.ts`) e
  `mascararCnpj` (em `cnpj.ts`). Pontuam aos poucos, tiram o que não é dígito e cortam no
  tamanho certo. `formatarCpf`/`formatarCnpj` seguem para a grid.
- CPF (usuário) e CNPJ (operadora) **não usam `[formField]`**: `[value]` + `(input)`. O
  handler grava o valor mascarado direto no `input.value` e no signal. Só o binding não
  basta: se a máscara devolve o mesmo valor de antes (digitar uma letra), o Angular não
  reescreve o DOM e a letra fica na tela.
- `maxlength` 14 no CPF e 18 no CNPJ. As dicas "Somente os 11 dígitos..." e "Com ou sem
  pontuação." saíram, porque a máscara já mostra o formato.
- O envio segue só com os dígitos (`somenteDigitos`). Backend sem mudança.

### O que a Task 19 entregou

- O usuário pediu duas colunas `INTEGER` 0/1. Ficou **uma coluna** `acomodacao VARCHAR(20)`,
  aprovada por ele: com duas colunas o banco aceitaria as duas marcadas ou nenhuma, e a regra
  do projeto proíbe flag numérica.
- Migration `V5`: `ADD COLUMN ... DEFAULT 'ENFERMARIA' NOT NULL` (planos antigos viram
  enfermaria) e `ck_plano_acomodacao` com os dois valores.
- `common/entity/Acomodacao` (`APARTAMENTO`, `ENFERMARIA`), gravado com
  `@Enumerated(EnumType.STRING)`. Nunca `ORDINAL`: reordenar o enum trocaria os dados.
- `PlanoRequest` com `@NotNull` ("selecione a acomodação"). Valor fora do enum cai no
  `HttpMessageNotReadableException` e responde 400.
- Cadastro: dois botões radiais num `fieldset` com `legend`, `name="acomodacao"`. Plano novo
  começa sem nada marcado. Igual ao combo de operadora, **sem `[formField]`**: `[checked]` e
  `(change)`, com o campo no schema só para o obrigatório.
- Rótulos em `ROTULO_DA_ACOMODACAO` no `models/plano.ts`, usados no cadastro e na coluna
  "Acomodação" da grid.

### Onde retomar na próxima sessão

Sessão de 10/12/2026: a Task 21 inteira foi aprovada de uma vez e feita em sequência. A próxima
feature ainda não foi definida: propor a lista e esperar o aval.

- **Tudo commitado até a Task 30** (`2d32578`, em 10/12/2026). Só falta commitar o hash no
  `frontend/CHANGELOG.md` e esta atualização do estado, no próximo commit.
- **Tudo commitado até a Task 31** (`8db97c2`, tags `api-v1.2.0` e `front-v1.3.0`, em
  16/12/2026). Próximo item: **4, Tabela de preços**.
  A `V8` já rodou na base de dev e o usuário já marcou Clientes no perfil (16/12/2026).
- Versões propostas para o commit da Task 31 (aplicar só com o aval, pelo ritual):
  **API 1.2.0 (MINOR)**, **tela 1.3.0 (MINOR)**, **`apiMinima` 1.2.0** (a tela usa `/clientes`).

- **Tudo commitado até a Task 33** (`324df8b`, tags `api-v1.3.0` e `front-v1.4.0`, em
  17/12/2026): API 1.3.0, tela 1.4.0, `apiMinima` 1.3.0. Só falta commitar o hash nos
  `CHANGELOG.md` e esta atualização do estado, no próximo commit.
- Ao subir o backend rodam a `V9` e a `V10`; depois marcar "Tabelas de preço" nos perfis.
- **Tasks 34 a 36 prontas, a commitar** (17/12/2026). Ao subir o backend rodam `V11` a `V14`.
  Depois: marcar Parâmetros gerais, Bancos e Vendedores nos perfis e cadastrar a senha padrão
  em Parâmetros gerais antes do primeiro vendedor. Próximo item: **6, Tabelas de comissão**.

- **Task 37 pronta, a commitar** (17/12/2026), junto com as Tasks 34 a 36. Ao subir o backend
  roda a `V15`. O site sobe com `cd site-vendedor` e `npm start` (porta 4300).
- **Tudo commitado até a Task 39** (`fc79866`, tags `api-v1.4.0`, `front-v1.5.0` e
  `site-v1.0.0`, em 17/12/2026): API 1.4.0, tela 1.5.0, site 1.0.0, `apiMinima` 1.4.0. Só falta
  commitar o hash nos `CHANGELOG.md` e esta atualização do estado, no próximo commit.
- Versões aplicadas (18/12/2026) para o commit da Task 40: API 1.5.0, tela 1.6.0,
  `apiMinima` 1.5.0; site segue 1.0.0. Tags: `api-v1.5.0` e `front-v1.6.0`.
- **Task 40 pronta, a commitar** (17/12/2026). Ao subir o backend rodam `V16` e `V17`; marcar
  "Tabelas de comissão" nos perfis. Próximo item: **7, Propostas**.

### O que a Task 37 entregou

- Decisões do usuário: site separado (jeito B), simples; o vendedor cadastra e edita só os
  clientes dele, sem excluir; muda os próprios dados de contato e pagamento; não troca a senha
  sozinho, só no primeiro acesso.
- Backend: `POST /portal/autenticacao/login` (só vendedor), autoridade `PORTAL:VENDEDOR`,
  `/portal/clientes` e `/portal/meus-dados`; `V15` com `cliente.vendedor_id`; vendedor com
  clientes não é excluído; CORS com a porta 4300.
- Site (`site-vendedor/`): rotas Clientes, Novo/Editar cliente e Meus dados; código de base
  copiado do HCorr (`ui/`, formatadores, interceptors, tema, troca de senha).
- HCorr: o cadastro de cliente mostra "Cadastrado por" quando veio do site.

### O que as Tasks 34 a 36 entregaram

- Parâmetros gerais (`V11`): tabela de uma linha; senha padrão do vendedor só em hash.
- Troca obrigatória de senha (`V12`, `usuario.trocar_senha`): liga ao criar usuário, ao mudar a
  senha pela tela de usuários, ao criar vendedor e ao redefinir a senha dele. Enquanto pendente,
  a API responde 403 "Troque a senha para continuar!" e a tela mostra um modal só com "Gravar".
- Bancos (`V13`): código de 3 dígitos único, nome e ativo; combo `/bancos/selecao` liberado
  também para quem acessa Vendedores; banco em vendedor não é excluído.
- Vendedores (`V14`): nome, CPF (obrigatório e único), telefone, e-mail, ativo e dados de
  pagamento opcionais (banco, agência, conta, PIX). Criar gera o usuário no perfil escondido
  "Vendedor (site)" com login `nlima`, `nlima1`... e a senha padrão. Excluir apaga o usuário.
- Tela de usuários: usuário de vendedor abre com aviso em modal, campos travados e só
  "Redefinir senha" (volta para a padrão e pede troca). A API recusa alterar ou excluir.
- Vendedor tentando entrar no HCorr: "Vendedor acessa pelo site do vendedor!".

### O que as Tasks 32 e 33 entregaram

- Plano ganhou a acomodação **Ambulatorial** (terceiro rádio). `V9` recria o check
  `ck_plano_acomodacao`.
- Tabela de preço (`V10`): `tabela_preco` (nome único por operadora), `tabela_preco_faixa`
  (ordem, idade inicial e final) e `tabela_preco_valor` (faixa × plano, `DECIMAL(12,2)`).
- Decisão do usuário (jeito B): faixas por tabela, nascem com as 10 da ANS e podem ser
  alteradas. Sem contratação, sem coparticipação e sem a regra RN63 (última ≤ 6× a primeira).
- Regras: primeira faixa começa em 0, faixas contíguas, só a última aberta, até 30 faixas,
  idade de 0 a 130; todo plano marcado tem valor ≥ 0 em toda faixa; planos da mesma operadora,
  sem repetir; fim da vigência ≥ início; operadora inativa recusada no novo e travada na edição.
- Plano usado em tabela de preço não pode ser excluído.
- `buscarParaEdicao` faz duas consultas (faixas, depois valores): o `join fetch` único
  duplicava as faixas (20 em vez de 10).
- Parâmetro obrigatório ausente na query vira 400 "Informe o parâmetro '...'!".
- Frontend: `shared/formatadores/moeda.ts` (`mascararMoeda`, `numeroDaMoeda`, `textoDaMoeda`)
  e `data.ts` (`formatarData`). A grade do cadastro é faixas × planos marcados, com
  "Adicionar faixa", "Restaurar faixas da ANS" e remover faixa; mudar a idade final move o
  início da seguinte.

### O que a Task 31 entregou

- Decisões do usuário: sem integração para CPF nem CNPJ; só CEP (ViaCEP), pelo backend.
  Dependentes ficam para Propostas. Sexo obrigatório na PF (Feminino ou Masculino).
- `V8`: tabela `cliente` (tipo, documento único, nome, campos de PF e de PJ, contato,
  endereço, ativo), com `ck_cliente_tipo` e `ck_cliente_sexo`. Recria `ck_permissao_menu` com
  `CLIENTES` e cria a linha `CLIENTES` (tudo desmarcado) em cada perfil não administrador.
- `common/entity`: `Cliente`, `TipoDePessoa`, `Sexo`; `Menu.CLIENTES`. `ClienteRepository`.
- `shared/util/DocumentoBrasileiro`: dígito de CPF e CNPJ, sem depender de classe interna do
  Hibernate Validator. `shared/config/ConfiguracaoDeRelogio` (`Clock`), usado para recusar
  nascimento no futuro.
- `/clientes` com permissão `CLIENTES:*`. O serviço limpa a pontuação, valida pelo tipo, zera
  os campos do outro tipo, confere telefone (10 ou 11 dígitos), CEP (8) e UF (27 siglas).
  A busca aceita CPF ou CNPJ com pontuação.
- `/enderecos/cep/{cep}` (`isAuthenticated()`), `ConsultaDeCepViaCep` com 5 s de tempo
  limite. Falha vira 503 com "Não foi possível buscar o CEP. Preencha o endereço manualmente!"
  (`ServicoExternoIndisponivelException`).
- Frontend: `features/clientes` (listagem padrão e cadastro). O tipo vem primeiro, e os campos
  só aparecem depois dele; na edição o tipo fica travado. Máscaras de CPF, CNPJ, telefone e
  CEP (`shared/formatadores/cep.ts`, `telefone.ts`). O CEP completo busca o endereço e só
  preenche campos vazios; a situação sai num `role="status"`.
- `ui-table`: coluna aceita `extenso` (sigla na tela, texto por extenso para o leitor de tela).
- Testes que usavam `/api/clientes` como rota inexistente passaram a usar
  `/api/rota-inexistente`. Os comandos git são do usuário.
- A `V6` já rodou na base de dev. A `V7` ainda não rodou no banco de desenvolvimento: se aplicam no próximo
  `spring-boot:run`. Lembrar do `JWT_SECRET` no ambiente, senão a API não sobe.
- Para o frontend, usar o PATH prefixado com a pasta do Node 22: `nvm use 22` trava nesta máquina.

### O que as Tasks 16 a 18 entregaram

- `shared/formatadores/cnpj.ts` com `formatarCnpj`. O `somenteDigitos` segue em `cpf.ts`.
- `features/operadoras/` e `features/planos/` no padrão de listagem da Task 14, registradas no
  `catalogo-de-abas` (Início, Operadoras, Planos, Usuários).
- Migration `V4`: tabela `plano` com `uk_plano_codigo_ans`, `fk_plano_operadora` e o índice
  `ix_plano_operadora`. `Plano` e `PlanoRepository` nasceram em `common/`, porque a feature de
  operadoras conta planos na guarda de exclusão.
- **Guarda de exclusão de operadora**: com plano vinculado, o service responde 400 com
  "Não é possível excluir: a operadora tem planos vinculados!". A FK no banco é a segunda trava.
- `/planos`: listar (busca por nome do plano, código na ANS ou nome da operadora), `{id}/editar`
  com `join fetch` na operadora, criar, atualizar, excluir. A listagem usa `join fetch` com
  `countQuery` separada, senão a paginação conta errado.
- **Operadora inativa**: não entra em plano novo nem em troca de operadora. Um plano que já é de
  operadora inativa salva normalmente se a operadora não mudar. No combo, ela aparece como
  "Nome (inativa)", porque `/operadoras/selecao` só traz as ativas.
- **O combo de operadora não usa `[formField]`.** Opções em `@for` nascem depois do `value` do
  `select`, e o valor se perdia. A seleção vai por `[selected]` em cada `option` e `(change)`,
  e o campo continua no schema para a crítica de obrigatório.
- A tela de planos chama `/operadoras/selecao` pelo próprio `ServicoDePlanos`: feature não
  importa de feature.
- Teste de FK no `@DataJpaTest` precisa de `deleteAllByIdInBatch`: o `delete` comum é barrado
  pelo próprio Hibernate (`TransientPropertyValueException`) antes de chegar no banco.

### O que a Task 15 entregou

Backend da feature de operadoras, primeira entidade de negócio do CRM.

- Migration `V3`: tabela `operadora` com `uk_operadora_cnpj` e `uk_operadora_codigo_ans`.
- `Operadora` e `OperadoraRepository` nasceram direto em `common/`, não dentro da feature.
  Motivo: `planos` referencia operadora e a guarda de exclusão vai precisar contar planos, e
  feature não importa de feature. Mesma razão que levou `Usuario` para lá.
- CRUD completo em `/operadoras`, mais `GET /operadoras/selecao`, que devolve só id e nome das
  ativas ordenadas por nome. É o que alimenta o combo da tela de planos, sem a tela de planos
  importar nada da feature de operadoras.
- **CNPJ guardado só com os 14 dígitos**, validado com `@CNPJ` do Hibernate Validator, que
  confere dígito verificador. O service limpa a pontuação antes de gravar, igual ao CPF.
- **Código na ANS** é `VARCHAR(10)`, obrigatório, único e só dígitos (`@Pattern`).
- A busca da listagem cobre nome, CNPJ e código na ANS, no mesmo formato da de usuários.
- A guarda de exclusão de operadora com planos vinculados entrou na Task 17.
- CNPJs válidos usados nos testes: `11222333000181`, `19131243000197`, `12345678000195`.
  Precisam passar no dígito verificador, então não serve qualquer sequência.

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
- **Cada ação é uma coluna própria**, com cabeçalho próprio (`Editar`, `Excluir`), declarada em
  `acoes`. Na Task 13 era uma coluna só com os dois botões lado a lado; a Task 14 separou, e é
  essa a forma válida hoje, travada por teste no `ui-table`.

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
- Node 22.23.3; a 14.21.3 da máquina não roda Angular 22. **`nvm use 22` travou nesta máquina**
  (pede elevação e nunca retorna): prefixar o PATH com
  `C:\Users\Lenovo\AppData\Roaming\nvm\v22.23.3` resolve e o build roda.
- **PowerShell 5.1**, não 7.
- Versões: Spring Boot 4.2.0, Angular 22.3.0, Tailwind 4.1, Vitest 5, Maven 3.9.11, Git 2.52.

## Repositório

- `https://github.com/NathanLima230820/hcorr.git`, branch `main`, **público**.
- Dois commits em `main`; histórico reescrito uma vez para tirar segredo da branch.
- O commit `cbee81e` levou as tasks 9, 11, 12, 13 e 14 inteiras, mais o movimento de `Usuario`
  e `UsuarioRepository` para `common/`. A árvore ficou limpa depois dele.
- **Tasks até a 25 commitadas em `bc71049`** (operadoras, planos, acomodação, máscaras e perfis). Os comandos git são do usuário.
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

- **Nome do perfil Administrador na grid de usuários**: a coluna "Perfil" mostra
  "Administrador" para o admin. Nas telas de perfil e no combo ele não aparece. Confirmar se
  também deve sumir da grid de usuários.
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
  Usuários em `/usuarios`, operadoras em `/operadoras` (listar, `selecao`, `{id}/editar`,
  criar, atualizar, excluir), planos em `/planos` (listar, `{id}/editar`, criar, atualizar,
  excluir) e perfis em `/perfis-acesso` (listar, `selecao`, `{id}/editar`, criar, atualizar,
  excluir). Todos exigem a permissão do menu. Console do H2 em
  `/api/h2` no perfil dev. Frontend em `http://localhost:4200`.
