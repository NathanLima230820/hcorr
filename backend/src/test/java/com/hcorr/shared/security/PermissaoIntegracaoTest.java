package com.hcorr.shared.security;

import static org.assertj.core.api.Assertions.assertThat;

import com.hcorr.common.entity.Menu;
import com.hcorr.common.entity.PerfilAcesso;
import com.hcorr.common.entity.PerfilAcessoPermissao;
import com.hcorr.common.entity.Usuario;
import com.hcorr.common.repository.PerfilAcessoRepository;
import com.hcorr.common.repository.UsuarioRepository;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.web.client.RestClient;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
class PermissaoIntegracaoTest {

    private static final String PLANO_VALIDO = """
            {"acomodacao":"ENFERMARIA","ativo":true,"codigoAns":"471234561","nome":"Essencial","operadoraId":999}""";

    private static final String CLIENTE_VALIDO = """
            {"ativo":true,"dataNascimento":"1990-05-10","documento":"52998224725","nome":"Mariana Souza",
            "sexo":"FEMININO","tipo":"PESSOA_FISICA"}""";

    @Autowired
    private PasswordEncoder codificadorDeSenha;

    @Autowired
    private PerfilAcessoRepository perfilAcessoRepository;

    @LocalServerPort
    private int porta;

    @Autowired
    private ServicoDeToken servicoDeToken;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @BeforeEach
    void limpar() {
        usuarioRepository.deleteAll();
        perfilAcessoRepository.findAll().stream()
                .filter(perfil -> !perfil.isAdministrador() && !perfil.isVendedor())
                .forEach(perfilAcessoRepository::delete);
    }

    @Test
    void leituraDeveVerAGridEAEdicaoMasNaoIncluirAlterarNemExcluir() {
        String token = usuarioCom("leitor", permissao(Menu.PLANOS, true, false, false, false));

        assertThat(status(HttpMethod.GET, "/api/planos", token, null)).isEqualTo(200);
        assertThat(status(HttpMethod.GET, "/api/planos/999/editar", token, null)).isEqualTo(404);
        assertThat(status(HttpMethod.POST, "/api/planos", token, PLANO_VALIDO)).isEqualTo(403);
        assertThat(status(HttpMethod.PUT, "/api/planos/999", token, PLANO_VALIDO)).isEqualTo(403);
        assertThat(status(HttpMethod.DELETE, "/api/planos/999", token, null)).isEqualTo(403);
    }

    @Test
    void inclusaoDeveCriarMasNaoAbrirAEdicao() {
        String token = usuarioCom("inclusor", permissao(Menu.PLANOS, false, true, false, false));

        assertThat(status(HttpMethod.GET, "/api/planos", token, null)).isEqualTo(200);
        assertThat(status(HttpMethod.GET, "/api/planos/999/editar", token, null)).isEqualTo(403);
        assertThat(status(HttpMethod.POST, "/api/planos", token, PLANO_VALIDO)).isEqualTo(400);
    }

    @Test
    void alteracaoDeveAbrirESalvarAEdicao() {
        String token = usuarioCom("alterador", permissao(Menu.PLANOS, false, false, true, false));

        assertThat(status(HttpMethod.GET, "/api/planos/999/editar", token, null)).isEqualTo(404);
        assertThat(status(HttpMethod.PUT, "/api/planos/999", token, PLANO_VALIDO)).isEqualTo(404);
        assertThat(status(HttpMethod.POST, "/api/planos", token, PLANO_VALIDO)).isEqualTo(403);
    }

    @Test
    void exclusaoDeveExcluirMasNaoAbrirAEdicao() {
        String token = usuarioCom("excluidor", permissao(Menu.PLANOS, false, false, false, true));

        assertThat(status(HttpMethod.GET, "/api/planos", token, null)).isEqualTo(200);
        assertThat(status(HttpMethod.DELETE, "/api/planos/999", token, null)).isEqualTo(404);
        assertThat(status(HttpMethod.GET, "/api/planos/999/editar", token, null)).isEqualTo(403);
    }

    @Test
    void menuSemPermissaoDeveSer403ComAMensagemPadrao() {
        String token = usuarioCom("leitor", permissao(Menu.PLANOS, true, false, false, false));

        ResponseEntity<String> resposta = chamar(HttpMethod.GET, "/api/operadoras", token, null);

        assertThat(resposta.getStatusCode().value()).isEqualTo(403);
        assertThat(resposta.getBody()).contains("Você não tem permissão para esta operação!");
        assertThat(status(HttpMethod.GET, "/api/usuarios", token, null)).isEqualTo(403);
        assertThat(status(HttpMethod.GET, "/api/perfis-acesso", token, null)).isEqualTo(403);
        assertThat(status(HttpMethod.GET, "/api/clientes", token, null)).isEqualTo(403);
        assertThat(status(HttpMethod.GET, "/api/tabelas-preco", token, null)).isEqualTo(403);
        assertThat(status(HttpMethod.GET, "/api/tabelas-preco/planos?operadoraId=1", token, null)).isEqualTo(403);
        assertThat(status(HttpMethod.POST, "/api/clientes", token, CLIENTE_VALIDO)).isEqualTo(403);
    }

    @Test
    void trocaDeSenhaPendenteDeveBarrarTudoAteTrocar() {
        String token = usuarioCom("pendente", permissao(Menu.PLANOS, true, false, false, false));
        Usuario usuario = usuarioRepository.buscarPorLogin("pendente").orElseThrow();
        usuario.setSenha(codificadorDeSenha.encode("antiga123"));
        usuario.setTrocarSenha(true);
        usuarioRepository.save(usuario);

        ResponseEntity<String> barrada = chamar(HttpMethod.GET, "/api/planos", token, null);
        assertThat(barrada.getStatusCode().value()).isEqualTo(403);
        assertThat(barrada.getBody()).contains("Troque a senha para continuar!");

        assertThat(status(HttpMethod.POST, "/api/autenticacao/trocar-senha", token, """
                {"novaSenha":"nova1234","senhaAtual":"antiga123"}""")).isEqualTo(204);
        assertThat(status(HttpMethod.GET, "/api/planos", token, null)).isEqualTo(200);
    }

    @Test
    void trocarSenhaSemTokenDeveSer401() {
        assertThat(status(HttpMethod.POST, "/api/autenticacao/trocar-senha", "token-invalido", """
                {"novaSenha":"nova1234","senhaAtual":"antiga123"}""")).isEqualTo(401);
    }

    @Test
    void bancosEVendedoresDevemExigirOMenu() {
        String token = usuarioCom("leitor", permissao(Menu.PLANOS, true, false, false, false));

        assertThat(status(HttpMethod.GET, "/api/bancos", token, null)).isEqualTo(403);
        assertThat(status(HttpMethod.GET, "/api/bancos/selecao", token, null)).isEqualTo(403);
        assertThat(status(HttpMethod.GET, "/api/vendedores", token, null)).isEqualTo(403);
        assertThat(status(HttpMethod.POST, "/api/usuarios/1/redefinir-senha", token, null)).isEqualTo(403);
    }

    @Test
    void quemAcessaVendedoresDeveConseguirOComboDeBancos() {
        String token = usuarioCom("leitor", permissao(Menu.VENDEDORES, true, false, false, false));

        assertThat(status(HttpMethod.GET, "/api/bancos/selecao", token, null)).isEqualTo(200);
        assertThat(status(HttpMethod.GET, "/api/bancos", token, null)).isEqualTo(403);
    }

    @Test
    void quemAcessaVendedoresDeveConseguirOsCombosDasComissoes() {
        String token = usuarioCom("leitor", permissao(Menu.VENDEDORES, true, false, false, false));

        assertThat(status(HttpMethod.GET, "/api/operadoras/selecao", token, null)).isEqualTo(200);
        assertThat(status(HttpMethod.GET, "/api/planos/selecao?operadoraId=1", token, null)).isEqualTo(200);
        assertThat(status(HttpMethod.GET, "/api/tabelas-comissao/selecao", token, null)).isEqualTo(200);
        assertThat(status(HttpMethod.GET, "/api/tabelas-comissao", token, null)).isEqualTo(403);
        assertThat(status(HttpMethod.GET, "/api/planos", token, null)).isEqualTo(403);
    }

    @Test
    void tabelasDeComissaoDevemExigirOMenu() {
        String token = usuarioCom("leitor", permissao(Menu.PLANOS, true, false, false, false));

        assertThat(status(HttpMethod.GET, "/api/tabelas-comissao", token, null)).isEqualTo(403);
        assertThat(status(HttpMethod.GET, "/api/tabelas-comissao/selecao", token, null)).isEqualTo(403);
        assertThat(status(HttpMethod.DELETE, "/api/tabelas-comissao/1", token, null)).isEqualTo(403);
    }

    @Test
    void parametrosGeraisDevemExigirOMenu() {
        String token = usuarioCom("leitor", permissao(Menu.PLANOS, true, false, false, false));

        assertThat(status(HttpMethod.GET, "/api/parametros-gerais/editar", token, null)).isEqualTo(403);
        assertThat(status(HttpMethod.PUT, "/api/parametros-gerais", token, """
                {"senhaPadraoVendedor":"padrao123"}""")).isEqualTo(403);
    }

    @Test
    void quemAcessaPlanosDeveConseguirOComboDeOperadoras() {
        String token = usuarioCom("leitor", permissao(Menu.PLANOS, true, false, false, false));

        assertThat(status(HttpMethod.GET, "/api/operadoras/selecao", token, null)).isEqualTo(200);
    }

    @Test
    void mudarOPerfilDeveValerNaHoraSemNovoLogin() {
        String token = usuarioCom("leitor", permissao(Menu.PLANOS, true, false, false, false));
        assertThat(status(HttpMethod.GET, "/api/planos", token, null)).isEqualTo(200);

        PerfilAcesso perfil = usuarioRepository.buscarComPermissoes("leitor").orElseThrow().getPerfilAcesso();
        perfil.setAtivo(false);
        perfilAcessoRepository.save(perfil);

        assertThat(status(HttpMethod.GET, "/api/planos", token, null)).isEqualTo(403);
    }

    @Test
    void usuarioInativadoDeveCairNo401MesmoComTokenValido() {
        String token = usuarioCom("leitor", permissao(Menu.PLANOS, true, false, false, false));

        Usuario usuario = usuarioRepository.buscarPorLogin("leitor").orElseThrow();
        usuario.setAtivo(false);
        usuarioRepository.save(usuario);

        assertThat(status(HttpMethod.GET, "/api/planos", token, null)).isEqualTo(401);
    }

    @Test
    void administradorDeveAcessarTudoESeuPerfilNaoDeveAparecer() {
        usuarioRepository.save(Usuario.builder()
                .ativo(true)
                .login("admin")
                .nome("Administrador")
                .perfilAcesso(perfilAcessoRepository.buscarAdministrador().orElseThrow())
                .senha("hash-qualquer")
                .build());
        String token = servicoDeToken.gerar("admin", List.of());
        Long idDoAdministrador = perfilAcessoRepository.buscarAdministrador().orElseThrow().getId();

        ResponseEntity<String> perfis = chamar(HttpMethod.GET, "/api/perfis-acesso", token, null);
        ResponseEntity<String> selecao = chamar(HttpMethod.GET, "/api/perfis-acesso/selecao", token, null);

        assertThat(perfis.getStatusCode().value()).isEqualTo(200);
        assertThat(perfis.getBody()).doesNotContain("Administrador");
        assertThat(selecao.getBody()).doesNotContain("Administrador");
        assertThat(status(HttpMethod.GET, "/api/perfis-acesso/" + idDoAdministrador + "/editar", token, null))
                .isEqualTo(404);
        assertThat(status(HttpMethod.DELETE, "/api/perfis-acesso/" + idDoAdministrador, token, null))
                .isEqualTo(404);
        assertThat(status(HttpMethod.GET, "/api/usuarios", token, null)).isEqualTo(200);
        assertThat(status(HttpMethod.GET, "/api/operadoras", token, null)).isEqualTo(200);
    }

    private String usuarioCom(String login, PerfilAcessoPermissao permissao) {
        PerfilAcesso perfil = PerfilAcesso.builder().administrador(false).ativo(true).nome("Perfil " + login).build();
        permissao.setPerfilAcesso(perfil);
        perfil.getPermissoes().add(permissao);
        perfil = perfilAcessoRepository.save(perfil);

        usuarioRepository.save(Usuario.builder()
                .ativo(true)
                .login(login)
                .nome(login)
                .perfilAcesso(perfil)
                .senha("hash-qualquer")
                .build());
        return servicoDeToken.gerar(login, List.of());
    }

    private PerfilAcessoPermissao permissao(Menu menu, boolean leitura, boolean inclusao, boolean alteracao,
            boolean exclusao) {
        return PerfilAcessoPermissao.builder()
                .alteracao(alteracao)
                .exclusao(exclusao)
                .inclusao(inclusao)
                .leitura(leitura)
                .menu(menu)
                .build();
    }

    private int status(HttpMethod metodo, String caminho, String token, String corpo) {
        return chamar(metodo, caminho, token, corpo).getStatusCode().value();
    }

    private ResponseEntity<String> chamar(HttpMethod metodo, String caminho, String token, String corpo) {
        RestClient.RequestBodySpec especificacao = RestClient.create("http://localhost:" + porta)
                .method(metodo)
                .uri(caminho)
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + token);
        if (corpo != null) {
            especificacao = especificacao.contentType(MediaType.APPLICATION_JSON).body(corpo);
        }
        return especificacao
                .retrieve()
                .onStatus(status -> true, (requisicao, resposta) -> {
                })
                .toEntity(String.class);
    }
}
