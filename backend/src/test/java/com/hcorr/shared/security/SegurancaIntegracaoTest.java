package com.hcorr.shared.security;

import static org.assertj.core.api.Assertions.assertThat;

import com.hcorr.common.entity.Usuario;
import com.hcorr.common.repository.PerfilAcessoRepository;
import com.hcorr.common.repository.UsuarioRepository;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.web.client.RestClient;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
class SegurancaIntegracaoTest {

    @Autowired
    private PerfilAcessoRepository perfilAcessoRepository;

    @Autowired
    private ServicoDeToken servicoDeToken;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @LocalServerPort
    private int porta;

    @Test
    void semTokenDeveRetornarNaoAutorizadoComApiError() {
        ResponseEntity<String> resposta = requisicao("/api/rota-inexistente", null);

        assertThat(resposta.getStatusCode().value()).isEqualTo(401);
        assertThat(resposta.getBody()).contains("Faça login para acessar este recurso!");
        assertThat(resposta.getBody()).contains("\"status\":401");
    }

    @Test
    void comTokenInvalidoDeveRetornarNaoAutorizado() {
        ResponseEntity<String> resposta = requisicao("/api/rota-inexistente", "token.completamente.invalido");

        assertThat(resposta.getStatusCode().value()).isEqualTo(401);
    }

    @Test
    void comTokenValidoDeveAtravessarOFiltroECairNoHandlerGlobal() {
        usuarioRepository.deleteAll();
        usuarioRepository.save(Usuario.builder()
                .ativo(true)
                .login("nathan")
                .nome("Nathan Lima")
                .perfilAcesso(perfilAcessoRepository.buscarAdministrador().orElseThrow())
                .senha("hash-qualquer")
                .build());
        String token = servicoDeToken.gerar("nathan", List.of());

        ResponseEntity<String> resposta = requisicao("/api/rota-inexistente", token);

        assertThat(resposta.getStatusCode().value()).isEqualTo(404);
        assertThat(resposta.getBody()).contains("Recurso não encontrado!");
    }

    @Test
    void tokenValidoDeUsuarioQueNaoExisteMaisDeveSer401() {
        usuarioRepository.deleteAll();
        String token = servicoDeToken.gerar("fantasma", List.of());

        ResponseEntity<String> resposta = requisicao("/api/rota-inexistente", token);

        assertThat(resposta.getStatusCode().value()).isEqualTo(401);
    }

    @Test
    void todaRespostaDeveLevarAVersaoDaApiNoCabecalho() {
        ResponseEntity<String> publica = requisicao("/api/status", null);
        ResponseEntity<String> negada = requisicao("/api/rota-inexistente", null);

        String versao = publica.getHeaders().getFirst("X-Versao-Api");
        assertThat(versao).matches("\\d+\\.\\d+\\.\\d+");
        assertThat(publica.getBody()).contains("\"versao\":\"" + versao + "\"");
        assertThat(negada.getStatusCode().value()).isEqualTo(401);
        assertThat(negada.getHeaders().getFirst("X-Versao-Api")).isEqualTo(versao);
    }

    @Test
    void corsDeveExporOCabecalhoDaVersaoParaOFrontend() {
        ResponseEntity<String> resposta = RestClient.create("http://localhost:" + porta)
                .get()
                .uri("/api/status")
                .header(HttpHeaders.ORIGIN, "http://localhost:4200")
                .retrieve()
                .onStatus(status -> true, (requisicao, corpo) -> {
                })
                .toEntity(String.class);

        assertThat(resposta.getHeaders().getFirst(HttpHeaders.ACCESS_CONTROL_EXPOSE_HEADERS))
                .contains("X-Versao-Api");
    }

    @Test
    void statusDeveSerPublicoESairSemToken() {
        ResponseEntity<String> resposta = requisicao("/api/status", null);

        assertThat(resposta.getStatusCode().value()).isEqualTo(200);
        assertThat(resposta.getBody()).contains("\"aplicacao\":\"hcorr\"");
    }

    private ResponseEntity<String> requisicao(String caminho, String token) {
        RestClient.RequestHeadersSpec<?> especificacao = RestClient.create("http://localhost:" + porta)
                .get()
                .uri(caminho);
        if (token != null) {
            especificacao = especificacao.header(HttpHeaders.AUTHORIZATION, "Bearer " + token);
        }
        return especificacao
                .retrieve()
                .onStatus(status -> true, (requisicao, resposta) -> {
                })
                .toEntity(String.class);
    }
}
