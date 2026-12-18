---
inclusion: fileMatch
fileMatchPattern: "backend/**"
---

# HCorr — Backend (Spring Boot)

Local: `backend/`. Build e execução pelo Maven Wrapper (`mvnw.cmd`), nunca por um Maven global.

## Stack

- Spring Boot 4.2.0, Java 21, Maven, packaging **war**.
- `groupId` `com.hcorr`, `artifactId` `hcorr`, pacote base `com.hcorr`.
- O war vai para um Tomcat externo na versão final. `spring-boot-starter-tomcat` fica em
  escopo `provided`: segue embarcado no dev (`mvnw spring-boot:run`) e é ignorado no deploy.
- A classe principal estende `SpringBootServletInitializer`, exigência do deploy em war.
- Spring Data JPA + Hibernate, H2 em arquivo, Flyway para migrations.
- Spring Security com JWT (`io.jsonwebtoken:jjwt`), Bean Validation, Lombok em `provided`.
- Jackson 3 (`tools.jackson.*`) no Spring Boot 4: datas já saem em ISO-8601, não usar
  `spring.jackson.serialization.write-dates-as-timestamps` (removido no Jackson 3).

## Comandos

```
cd backend
.\mvnw.cmd -q -DskipTests compile      # compilar (validação rápida)
.\mvnw.cmd -q -DskipTests package      # gerar o war
.\mvnw.cmd spring-boot:run             # executar no dev (porta 8080, context-path /api)
.\mvnw.cmd test                        # testes
```

## Arquitetura (package-by-feature) — `com.hcorr`

- `shared/` — `config`, `security`, `exception` (+ `handler`), `util`.
- `common/entity`, `common/repository` — só o que é de fato compartilhado entre features.
- `features/<feature>/` — só PASTAS, nunca arquivo solto ao lado de pasta:
  `controller/`, `service/`, `repository/`, `entity/`, `filter/` (records de entrada),
  `mapper/` (opcional), `dto/request/`, `dto/response/`.
- Limites de camada: controller não tem regra de negócio, service não conhece HTTP,
  repository não conhece DTO.
- Uma feature não importa classe de outra feature. O que precisa ser compartilhado sobe
  para `common/` ou `shared/`.

## Padrões de código

- Imports em ordem alfabética dentro de cada grupo.
- Pacotes em minúsculas coladas, classes em PascalCase, nomes em pt-br.
- Entidade com Lombok (`@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor`),
  `@Table(name = "...")` e `@Column(name = "...")` explícitos, nome da classe no singular.
- Criar entidade no service pelo builder, sem `new` + `set` e sem setar id.
- Injeção por construtor (`@RequiredArgsConstructor`), nunca `@Autowired` em campo.
- NUNCA retornar entidade do controller: sempre DTO.

### DTOs — um por caso de uso, nomeado pelo método

- O DTO leva o nome do MÉTODO que o devolve: `listar` → `XxxListarResponse`,
  `editar` → `XxxEditarResponse`. Abre mão da reutilização genérica para casar 1:1 com
  o caso de uso.
- Listagem traz o MÍNIMO que a grid mostra, mais o id. O objeto completo só na edição.
- `XxxResponse` (sem sufixo de método) espelha a entidade e é o retorno de `criar` e
  `atualizar`, montado por `XxxResponse.from(entidade)`.
- `XxxRequest` para entrada, com Bean Validation (`@NotBlank`, `@NotNull`, `@Size`,
  `@Email`). Request nunca recebe id no corpo: o id vem do path.
- DTO é `record`.

### Controller

- `@RestController` com `@RequestMapping("/<feature>")`. O prefixo `/api` vem do
  context-path, não do mapping.
- A tela de edição chama `GET /xxx/{id}/editar` → método `editar` (não `buscarPorId`),
  que carrega de uma vez tudo que a edição precisa, cabeçalho mais filhos, usando `join fetch`
  em vez de N consultas.
- `listar` recebe um record `XxxFilter` (campos em ordem alfabética, montado no controller);
  `criar`, `atualizar` e `excluir` recebem parâmetros diretos (`Long id`, `XxxRequest`).
- Listagem que pode crescer usa `Pageable`, com página de 100 registros por padrão
  (`@PageableDefault(size = 100)`), para casar com a rolagem infinita do `ui-table`.
- Listagem paginada devolve `PaginaResponse` de `shared/dto`, não o `Page` do Spring: o JSON
  do `Page` tem forma instável e campos em inglês.
- Verbos: `GET` listar/editar, `POST` criar, `PUT` atualizar, `DELETE` excluir.

### Consultas

- JPQL/HQL em `@Query` com parâmetros nomeados, ou Specifications quando o filtro é dinâmico.
- SQL nativo é proibido sem autorização explícita do usuário, porque trava a migração
  para Oracle ou MySQL.
- Filtro opcional nulo não entra na consulta; não montar string de query concatenada.
- Não usar `join fetch` em duas coleções aninhadas numa consulta só: as linhas se multiplicam
  (faixas repetidas). Carregar em duas consultas, como `TabelaPrecoRepository.buscarParaEdicao`.

### Erros

- Um único `@RestControllerAdvice` traduz exceção em corpo `ApiError` padrão
  (timestamp, status, mensagem, campos com erro).
- Exceções de negócio próprias em `shared/exception`: `RegraNegocioException` → 400,
  `RecursoNaoEncontradoException` → 404.
- Mensagem ao usuário em pt-br terminando com `!`. Stack trace nunca vai na resposta.

### Segurança

- Filtro JWT valida o token e popula o `SecurityContext`. Endpoints de autenticação
  liberados, todo o resto autenticado.
- Senha com `BCryptPasswordEncoder`, nunca em texto puro nem em log.
- `JWT_SECRET` por variável de ambiente, mínimo 32 caracteres, sem valor padrão em `prod`.
- CORS declarado na config de segurança para a origem do frontend, não espalhado em
  `@CrossOrigin`.

### Integração com serviço externo

- Sempre pelo backend, nunca direto da tela: o navegador não fala com terceiro.
- O provedor fica atrás de uma interface no `service/` da feature (ex.: `ConsultaDeCep`,
  implementada por `ConsultaDeCepViaCep`). Trocar de provedor custa uma classe.
- `RestClient` montado na própria classe, com tempo limite (`SimpleClientHttpRequestFactory`) e
  URL por propriedade com valor padrão (`hcorr.cep.url`). Um construtor recebe o `RestClient`
  pronto, para o teste usar `MockRestServiceServer` sem rede.
- "Não achei" vira 404; falha ou tempo esgotado do terceiro vira
  `ServicoExternoIndisponivelException` → 503, com mensagem que deixa o usuário seguir à mão.
- Decisão de 10/12/2026: sem consulta de CPF nem de CNPJ (CPF só existe pago, pelo Serpro).

### Permissões (perfis de acesso)

- O `FiltroJwt` lê do banco, a cada requisição, o usuário e o perfil dele
  (`FonteDeAutoridades`). Usuário inativo ou inexistente vira 401; mudar um perfil vale na hora.
- Autoridade no formato `MENU:OPERACAO` (`PLANOS:INCLUSAO`), mais `MENU:ACESSO` quando qualquer
  uma das quatro está marcada. O perfil `administrador` recebe todas, sem linhas de permissão.
- **Todo endpoint de feature leva `@PreAuthorize`**, sem exceção:
  `listar` → `hasAuthority('X:ACESSO')`; `editar` → `hasAnyAuthority('X:LEITURA', 'X:ALTERACAO')`;
  `criar` → `X:INCLUSAO`; `atualizar` → `X:ALTERACAO`; `excluir` → `X:EXCLUSAO`. Endpoint de
  seleção (`/selecao`) libera o `ACESSO` de quem usa o combo.
- Menu novo: valor novo no `enum Menu`, migration que amplia o `ck_permissao_menu`, e o
  `@PreAuthorize` no controller. O Administrador já ganha o menu sozinho.
- `@WebMvcTest` não carrega a segurança de método: o 403 de cada regra é testado em
  `PermissaoIntegracaoTest`, com usuário e perfil de verdade.
- Perfis escondidos: `administrador = true` e `vendedor = true` não aparecem na tela de perfis nem
  no combo do usuário. Toda consulta de perfil editável filtra os dois.

### Senha e troca obrigatória

- `usuario.trocar_senha` marca a troca pendente. Liga quando o admin cria o usuário, muda a
  senha dele, cria um vendedor ou redefine a senha do vendedor.
- Com a troca pendente, o `FiltroJwt` dá só a autoridade `SENHA:TROCA_PENDENTE`
  (`TrocaDeSenhaPendente`). Todo endpoint com `@PreAuthorize` responde 403 "Troque a senha para
  continuar!". Só `POST /autenticacao/trocar-senha` passa.
- A nova senha tem de 6 a 60 caracteres, não pode ser a atual nem a senha padrão do vendedor.

### Parâmetros gerais

- Tabela `parametro_geral` com uma linha só e uma coluna por parâmetro, tipada.
  `ParametroGeralRepository.buscar()` devolve a linha.
- Senha padrão do vendedor guardada só como hash BCrypt. A API diz apenas se ela foi definida;
  o vendedor novo recebe uma cópia do hash.

### Vendedores

- `vendedor` aponta para um `usuario` (1 para 1) do perfil escondido "Vendedor (site)". O
  cadastro de vendedor cria e mantém esse usuário: nome e ativo vão junto, o login nunca muda.
- Login gerado por `GeradorDeLogin`: primeira letra do nome + última palavra, sem acento e em
  minúsculas; se já existir, ganha 1, 2, ...
- Vendedor não entra no HCorr ("Vendedor acessa pelo site do vendedor!") e não conta como
  "único usuário ativo". Na tela de usuários só se redefine a senha dele.
- Vendedor com clientes não é excluído: inativa.

### Tabelas de comissão

- `tabela_comissao` (nome único, vigência, ativo) com `tabela_comissao_parcela` (ordem,
  `vitalicio`, `percentual_corretora DECIMAL(7,2)`, `percentual_vendedor DECIMAL(5,2)`).
  A tabela não é de uma operadora; serve para várias.
- A requisição manda só a lista de percentuais, em ordem: as primeiras são a 1ª, 2ª... parcela e
  a última é sempre o vitalício. Mínimo 2 linhas, máximo 30.
- Corretora: 0% a 1.000% sobre o valor da parcela. Vendedor: 0% a 100% sobre o que a corretora
  recebeu. O cálculo é do futuro módulo Repasse de vendas.
- `vendedor_comissao` liga vendedor + plano (único por vendedor) a uma tabela; salvo junto com o
  vendedor (`VendedorRequest.comissoes`). Plano, operadora ou tabela inativos não entram em
  vínculo novo; vínculo antigo continua. Plano ou tabela em vínculo não são excluídos.

### Portal (site do vendedor)

- Rotas em `/portal/...`, no controller `PortalXxxController` da própria feature
  (`clientes`, `vendedores`, `autenticacao`), para reaproveitar o service sem importar outra
  feature.
- O perfil de vendedor dá só a autoridade `PORTAL:VENDEDOR` (`PortalDoVendedor`). Toda rota do
  portal leva `@PreAuthorize("hasAuthority('PORTAL:VENDEDOR')")`; rota do HCorr nunca aceita
  essa autoridade, a não ser combo liberado de propósito (`/bancos/selecao`).
- `POST /portal/autenticacao/login` aceita só vendedor ("Este acesso é só para vendedores!").
- O vendedor da sessão vem de `UsuarioAutenticado` + `VendedorRepository.buscarPorLogin`.
  Cliente do portal sempre filtra por `cliente.vendedor_id`; o de outro vendedor é 404.

## Configuração

- `application.yml` com o que é comum; `application-dev.yml` (H2 em arquivo, console
  habilitado, log de SQL) e `application-prod.yml` (datasource e segredos por variável
  de ambiente, console desabilitado).
- Nenhuma credencial versionada.

## Testes

- `spring-boot-starter-test` e `spring-security-test`.
- Service com Mockito, controller com `@WebMvcTest`, repository com `@DataJpaTest`.
- Nome do teste descreve o comportamento em pt-br.
