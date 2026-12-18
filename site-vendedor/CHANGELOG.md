# Changelog — site do vendedor

Versões em `major.minor.patch`. A versão fica em `site-vendedor/package.json` (`version`), junto
da versão mínima da API que o site aceita (`hcorr.apiMinima`).

## [1.0.0] — commit `fc79866` — exige API 1.4.0

### Adicionado

- Login só para vendedor, com troca obrigatória de senha no primeiro acesso.
- Clientes: o vendedor lista, cadastra e edita só os clientes que ele cadastrou (PF ou PJ, com
  máscaras e endereço pelo CEP). Não há exclusão.
- Meus dados: nome, CPF e login só para leitura; telefone, e-mail, banco, agência, conta e PIX
  editáveis.
- Ícone de usuário no cabeçalho, com painel igual ao do HCorr: nome, login, versões, Meus dados,
  interruptor de modo escuro e Sair. O menu fica só com Clientes.
- Mudar o CEP do cliente troca logradouro, bairro, cidade e UF; número e complemento ficam.
