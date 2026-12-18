# Changelog — tela (frontend)

Versões em `major.minor.patch`. A versão fica em `frontend/package.json` (`version`), junto da
versão mínima da API que esta tela aceita (`hcorr.apiMinima`).

## [1.6.0] — a commitar — exige API 1.5.0

### Adicionado

- Tela de tabelas de comissão: listagem e cadastro com 1ª parcela, 2ª parcela e Vitalício,
  "Adicionar parcela" e máscara de percentual.
- Bloco "Comissões" no cadastro de vendedor: operadora, plano e tabela por linha.

## [1.5.0] — commit `fc79866` — exige API 1.4.0

### Adicionado

- Tela de Parâmetros gerais, com a senha padrão do vendedor.
- Modal de troca de senha obrigatória, só com "Gravar", na frente do sistema.
- Telas de Bancos e de Vendedores (login gerado e dados de pagamento).
- Na tela de usuários, o usuário de vendedor abre com aviso em modal, campos travados e o botão
  "Redefinir senha".
- No cadastro de cliente, "Cadastrado por" quando o cliente veio do site do vendedor.

### Alterado

- Mudar o CEP do cliente troca logradouro, bairro, cidade e UF, mesmo já preenchidos; número
  e complemento ficam.

## [1.4.0] — commit `324df8b` — exige API 1.3.0

### Adicionado

- Tela de tabelas de preço: listagem e cadastro com grade de faixas etárias × planos, faixas
  editáveis ("Adicionar faixa", "Restaurar faixas da ANS", remover) e máscara de moeda.
- Opção Ambulatorial na acomodação do plano.

## [1.3.0] — commit `8db97c2` — exige API 1.2.0

### Adicionado

- Tela de clientes: listagem e cadastro PF ou PJ, com campos que mudam pelo tipo, máscaras de
  CPF, CNPJ, telefone e CEP, e endereço preenchido pelo CEP.

### Alterado

- Borda dos campos no tema claro mais escura, com contraste de 4,8:1 (WCAG 1.4.11).

## [1.2.0] — commit `2d32578` — exige API 1.1.0

### Adicionado

- Toast de aviso no meio, embaixo: some em 5 s, fecha no ×, empilha até 5 e pausa com mouse ou
  foco em cima. Avisa ao salvar e ao excluir em todas as telas.
- Modo escuro em todo o sistema, com interruptor no painel do usuário. Segue o tema do
  computador até a pessoa escolher, e a escolha fica salva no navegador.
- Destaque, no menu, do item da aba ativa.

### Alterado

- Cabeçalho e abas na largura toda, com o HCorr no cabeçalho; o menu virou um cartão flutuante.
- Raio e sombra padronizados: blocos em `rounded-lg` e `shadow-sm`, campos e botões em
  `rounded`.
- O contador e o "Carregar mais" ficam dentro do bloco da grid, que desce até o fim da área.
- Cores passaram a ser tokens (`bg-superficie`, `text-texto`...) definidos em `styles.css`.

## [1.1.0] — commit `bc71049` — exige API 1.1.0

### Adicionado

- Aba Início fixa, sem fechar e fora do menu lateral.
- Botão do usuário com painel: nome, perfil, versão da tela, versão da API e Sair.
- Checagem de compatibilidade com a API ao abrir e em toda resposta, com tela de bloqueio.

## [1.0.0] — commit `480dd91` — exige API 1.0.0

Base do versionamento. No código desse commit o `package.json` ainda dizia `0.0.0`.

### Adicionado

- Login, abas, usuários, operadoras, planos e perfis de acesso.
- Telas e ações filtradas pela permissão do perfil.
