package com.hcorr.features.autenticacao;

import static org.assertj.core.api.Assertions.assertThat;

import com.hcorr.common.entity.Usuario;
import com.hcorr.common.repository.PerfilAcessoRepository;
import com.hcorr.common.repository.UsuarioRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.web.client.RestClient;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
class AutenticacaoIntegracaoTest {

    @Autowired
    private PasswordEncoder codificadorDeSenha;

    @Autowired
    private PerfilAcessoRepository perfilAcessoRepository;

    @LocalServerPort
    private int porta;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @BeforeEach
    void prepararUsuario() {
        usuarioRepository.deleteAll();
        usuarioRepository.save(Usuario.builder()
                .ativo(true)
                .login("admin")
                .nome("Administrador")
                .perfilAcesso(perfilAcessoRepository.buscarAdministrador().orElseThrow())
                .senha(codificadorDeSenha.encode("admin"))
                .build());
    }

    @Test
    void senhaCorretaDeveDevolverTokenUsavelEmRotaAutenticada() {
        ResponseEntity<String> login = login("admin", "admin");

        assertThat(login.getStatusCode().value()).isEqualTo(200);
        assertThat(login.getBody()).contains("\"login\":\"admin\"");
        assertThat(login.getBody()).contains("\"nome\":\"Administrador\"");
        assertThat(login.getBody()).contains("PERFIS_ACESSO:EXCLUSAO");

        String token = tokenDe(login.getBody());
        assertThat(token).isNotBlank();

        ResponseEntity<String> protegida = RestClient.create("http://localhost:" + porta)
                .get()
                .uri("/api/rota-inexistente")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                .retrieve()
                .onStatus(status -> true, (requisicao, resposta) -> {
                })
                .toEntity(String.class);

        assertThat(protegida.getStatusCode().value()).isEqualTo(404);
    }

    @Test
    void senhaErradaDeveResponder401SemRevelarSeOUsuarioExiste() {
        ResponseEntity<String> resposta = login("admin", "errada");

        assertThat(resposta.getStatusCode().value()).isEqualTo(401);
        assertThat(resposta.getBody()).contains("Usuário ou senha inválidos!");
    }

    @Test
    void loginInexistenteDeveResponderOMesmoQueSenhaErrada() {
        ResponseEntity<String> resposta = login("fantasma", "qualquer");

        assertThat(resposta.getStatusCode().value()).isEqualTo(401);
        assertThat(resposta.getBody()).contains("Usuário ou senha inválidos!");
    }

    @Test
    void usuarioInativoDeveResponder401AvisandoQueEstaInativo() {
        Usuario inativo = usuarioRepository.buscarPorLogin("admin").orElseThrow();
        inativo.setAtivo(false);
        usuarioRepository.save(inativo);

        ResponseEntity<String> resposta = login("admin", "admin");

        assertThat(resposta.getStatusCode().value()).isEqualTo(401);
        assertThat(resposta.getBody()).contains("Usuário inativo!");
    }

    @Test
    void senhaNaoDeveSerGravadaEmTextoPuro() {
        String hash = usuarioRepository.buscarPorLogin("admin").orElseThrow().getSenha();

        assertThat(hash).isNotEqualTo("admin");
        assertThat(hash).startsWith("$2");
        assertThat(codificadorDeSenha.matches("admin", hash)).isTrue();
    }

    private ResponseEntity<String> login(String login, String senha) {
        String corpo = """
                {"login":"%s","senha":"%s"}""".formatted(login, senha);
        return RestClient.create("http://localhost:" + porta)
                .post()
                .uri("/api/autenticacao/login")
                .contentType(MediaType.APPLICATION_JSON)
                .body(corpo)
                .retrieve()
                .onStatus(status -> true, (requisicao, resposta) -> {
                })
                .toEntity(String.class);
    }

    private String tokenDe(String corpo) {
        int inicio = corpo.indexOf("\"token\":\"") + 9;
        return corpo.substring(inicio, corpo.indexOf('"', inicio));
    }
}
