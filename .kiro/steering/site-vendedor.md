---
inclusion: fileMatch
fileMatchPattern: "site-vendedor/**"
---

# HCorr — Site do vendedor

Local: `site-vendedor/`. Projeto Angular separado do HCorr (decisão do usuário em 17/12/2026),
mais simples de propósito. Vale tudo do `frontend.md` (Angular 22, signals, Tailwind 4, tokens
de cor, acessibilidade, sem comentários, imports em ordem), com estas diferenças:

## Diferenças em relação ao HCorr

- **Rotas em vez de abas**: Angular Router com `withComponentInputBinding()`. O id da rota
  chega como `input` texto e vira número no `transform`.
- **Sem perfis nem permissões na tela**: quem entra é sempre vendedor e pode tudo o que o site
  mostra. O backend exige `PORTAL:VENDEDOR` em toda rota `/portal/...`.
- **Login próprio**: `POST /portal/autenticacao/login`, que recusa quem não é vendedor.
- **Sem reautenticação**: um 401 fora do login encerra a sessão (`interceptor-de-sessao`).
- **Sem botão de trocar senha**: só a troca obrigatória do primeiro acesso, no mesmo modal do
  HCorr. Quem redefine a senha é o HCorr.
- **Clientes**: o vendedor lista, cadastra e edita só os dele; não exclui.
- **Meus dados**: nome, CPF e login só leitura; contato e pagamento editáveis. Abre pelo painel
  do usuário (ícone no cabeçalho), junto com o modo escuro e o Sair; o menu tem só Clientes.

## Código copiado do HCorr

`core/http`, `core/configuracao`, `core/sistema`, `core/avisos`, `core/tema`, `ui/`,
`shared/formatadores` e `layout/troca-de-senha` foram copiados do `frontend/`. Correção feita
num lado vale levar para o outro.

## Comandos

```
cd site-vendedor
npm start                  # http://localhost:4300
npx ng build
npx ng test --watch=false
npx prettier --check .
```

## Versão

Versão própria em `site-vendedor/package.json`, com `hcorr.apiMinima` e `CHANGELOG.md`, no
mesmo ritual de commit do HCorr.
