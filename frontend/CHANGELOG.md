# Changelog — tela (frontend)

Versões em `major.minor.patch`. A versão fica em `frontend/package.json` (`version`), junto da
versão mínima da API que esta tela aceita (`hcorr.apiMinima`).

## [1.1.0] — a commitar — exige API 1.1.0

### Adicionado

- Aba Início fixa, sem fechar e fora do menu lateral.
- Botão do usuário com painel: nome, perfil, versão da tela, versão da API e Sair.
- Checagem de compatibilidade com a API ao abrir e em toda resposta, com tela de bloqueio.

## [1.0.0] — commit `480dd91` — exige API 1.0.0

Base do versionamento. No código desse commit o `package.json` ainda dizia `0.0.0`.

### Adicionado

- Login, abas, usuários, operadoras, planos e perfis de acesso.
- Telas e ações filtradas pela permissão do perfil.
