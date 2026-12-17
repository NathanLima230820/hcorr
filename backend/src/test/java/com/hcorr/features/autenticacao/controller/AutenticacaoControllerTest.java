package com.hcorr.features.autenticacao.controller;

import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.hcorr.features.autenticacao.dto.request.LoginRequest;
import com.hcorr.features.autenticacao.dto.request.TrocaDeSenhaRequest;
import com.hcorr.features.autenticacao.dto.response.LoginResponse;
import com.hcorr.features.autenticacao.service.ServicoDeAutenticacao;
import com.hcorr.features.autenticacao.service.ServicoDeTrocaDeSenha;
import com.hcorr.shared.exception.CredencialInvalidaException;
import com.hcorr.shared.security.FonteDeAutoridades;
import com.hcorr.shared.security.ServicoDeToken;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

@WebMvcTest(AutenticacaoController.class)
@ActiveProfiles("test")
@WithMockUser
class AutenticacaoControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ServicoDeAutenticacao servicoDeAutenticacao;

    @MockitoBean
    private FonteDeAutoridades fonteDeAutoridades;

    @MockitoBean
    private ServicoDeToken servicoDeToken;

    @MockitoBean
    private ServicoDeTrocaDeSenha servicoDeTrocaDeSenha;

    @Test
    void deveDevolverTokenQuandoACredencialEValida() throws Exception {
        given(servicoDeAutenticacao.login(new LoginRequest("admin", "admin")))
                .willReturn(new LoginResponse("admin", "Administrador", "Administrador", List.of("PLANOS:ACESSO"),
                        "jwt-de-teste", true));

        mockMvc.perform(requisicao("admin", "admin"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.login").value("admin"))
                .andExpect(jsonPath("$.nome").value("Administrador"))
                .andExpect(jsonPath("$.perfilAcessoNome").value("Administrador"))
                .andExpect(jsonPath("$.permissoes[0]").value("PLANOS:ACESSO"))
                .andExpect(jsonPath("$.token").value("jwt-de-teste"))
                .andExpect(jsonPath("$.trocarSenha").value(true));
    }

    @Test
    void trocarSenhaDeveResponder204() throws Exception {
        mockMvc.perform(post("/autenticacao/trocar-senha")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"novaSenha":"nova123","senhaAtual":"padrao123"}"""))
                .andExpect(status().isNoContent());

        verify(servicoDeTrocaDeSenha).trocar(new TrocaDeSenhaRequest("nova123", "padrao123"));
    }

    @Test
    void novaSenhaCurtaDeveResponder400ComOCampoCriticado() throws Exception {
        mockMvc.perform(post("/autenticacao/trocar-senha")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"novaSenha":"123","senhaAtual":"padrao123"}"""))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos[0].campo").value("novaSenha"));
    }

    @Test
    void credencialInvalidaDeveResponder401ComApiError() throws Exception {
        given(servicoDeAutenticacao.login(new LoginRequest("admin", "errada")))
                .willThrow(new CredencialInvalidaException("Usuário ou senha inválidos!"));

        mockMvc.perform(requisicao("admin", "errada"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.mensagem").value("Usuário ou senha inválidos!"));
    }

    @Test
    void loginEmBrancoDeveResponder400ComOCampoCriticado() throws Exception {
        mockMvc.perform(requisicao("  ", "admin"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.mensagem").value("Verifique os campos informados!"))
                .andExpect(jsonPath("$.campos[0].campo").value("login"))
                .andExpect(jsonPath("$.campos[0].mensagem").value("informe o usuário"));
    }

    private MockHttpServletRequestBuilder requisicao(String login, String senha) {
        String corpo = """
                {"login":"%s","senha":"%s"}""".formatted(login, senha);
        return post("/autenticacao/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(corpo);
    }
}
