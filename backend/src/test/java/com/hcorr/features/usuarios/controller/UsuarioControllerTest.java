package com.hcorr.features.usuarios.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.hcorr.features.usuarios.dto.request.UsuarioRequest;
import com.hcorr.features.usuarios.dto.response.UsuarioEditarResponse;
import com.hcorr.features.usuarios.dto.response.UsuarioListarResponse;
import com.hcorr.features.usuarios.dto.response.UsuarioResponse;
import com.hcorr.features.usuarios.filter.UsuarioFilter;
import com.hcorr.features.usuarios.service.ServicoDeUsuario;
import com.hcorr.shared.dto.PaginaResponse;
import com.hcorr.shared.exception.RegraNegocioException;
import com.hcorr.shared.security.FonteDeAutoridades;
import com.hcorr.shared.security.ServicoDeToken;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(UsuarioController.class)
@ActiveProfiles("test")
@WithMockUser
class UsuarioControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private FonteDeAutoridades fonteDeAutoridades;

    @MockitoBean
    private ServicoDeToken servicoDeToken;

    @MockitoBean
    private ServicoDeUsuario servicoDeUsuario;

    @Test
    void listarDeveDevolverEnvelopeDePaginaEmPortugues() throws Exception {
        given(servicoDeUsuario.listar(any(), any())).willReturn(new PaginaResponse<>(
                List.of(new UsuarioListarResponse(1L, true, "52998224725", "nathan", "Nathan Lima", "Vendedor")),
                0, 100, 1, true));

        mockMvc.perform(get("/usuarios"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.total").value(1))
                .andExpect(jsonPath("$.pagina").value(0))
                .andExpect(jsonPath("$.tamanho").value(100))
                .andExpect(jsonPath("$.ultima").value(true))
                .andExpect(jsonPath("$.conteudo[0].login").value("nathan"))
                .andExpect(jsonPath("$.conteudo[0].nome").value("Nathan Lima"))
                .andExpect(jsonPath("$.conteudo[0].perfilAcessoNome").value("Vendedor"));
    }

    @Test
    void listarDeveMontarOFiltroComOsParametrosDaUrl() throws Exception {
        given(servicoDeUsuario.listar(any(), any()))
                .willReturn(new PaginaResponse<>(List.of(), 0, 100, 0, true));

        mockMvc.perform(get("/usuarios").param("apenasAtivos", "true").param("termo", "nathan"))
                .andExpect(status().isOk());

        verify(servicoDeUsuario).listar(eq(new UsuarioFilter(true, "nathan")), any(Pageable.class));
    }

    @Test
    void editarDeveDevolverOsDadosSemASenha() throws Exception {
        given(servicoDeUsuario.editar(7L))
                .willReturn(new UsuarioEditarResponse(7L, false, true, "52998224725", "nathan", "Nathan Lima", 3L,
                        "Vendedor", false));

        mockMvc.perform(get("/usuarios/7/editar"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.login").value("nathan"))
                .andExpect(jsonPath("$.perfilAcessoId").value(3))
                .andExpect(jsonPath("$.vendedor").value(false))
                .andExpect(jsonPath("$.senha").doesNotExist());
    }

    @Test
    void redefinirSenhaDeveResponder204() throws Exception {
        mockMvc.perform(post("/usuarios/7/redefinir-senha"))
                .andExpect(status().isNoContent());

        verify(servicoDeUsuario).redefinirSenha(7L);
    }

    @Test
    void criarDeveResponder201ComOUsuarioCriado() throws Exception {
        given(servicoDeUsuario.criar(any()))
                .willReturn(new UsuarioResponse(7L, true, null, "nathan", "Nathan Lima", 3L));

        mockMvc.perform(post("/usuarios")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"ativo":true,"login":"nathan","nome":"Nathan Lima","senha":"segredo"}"""))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(7))
                .andExpect(jsonPath("$.senha").doesNotExist());
    }

    @Test
    void criarSemNomeDeveResponder400ComOCampoCriticado() throws Exception {
        mockMvc.perform(post("/usuarios")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"ativo":true,"login":"nathan","nome":"  ","senha":"segredo"}"""))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.mensagem").value("Verifique os campos informados!"))
                .andExpect(jsonPath("$.campos[0].campo").value("nome"))
                .andExpect(jsonPath("$.campos[0].mensagem").value("informe o nome"));
    }

    @Test
    void cpfInvalidoDeveResponder400() throws Exception {
        mockMvc.perform(post("/usuarios")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"ativo":true,"cpf":"11111111111","login":"nathan","nome":"Nathan","senha":"segredo"}"""))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos[0].campo").value("cpf"));
    }

    @Test
    void atualizarDeveChamarOServicoComOIdDoPath() throws Exception {
        given(servicoDeUsuario.atualizar(eq(7L), any()))
                .willReturn(new UsuarioResponse(7L, true, null, "nathan", "Nathan Lima", 3L));

        mockMvc.perform(put("/usuarios/7")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"ativo":true,"login":"nathan","nome":"Nathan Lima"}"""))
                .andExpect(status().isOk());

        verify(servicoDeUsuario).atualizar(eq(7L), any(UsuarioRequest.class));
    }

    @Test
    void excluirDeveResponder204() throws Exception {
        mockMvc.perform(delete("/usuarios/7"))
                .andExpect(status().isNoContent());

        verify(servicoDeUsuario).excluir(7L);
    }

    @Test
    void regraDeNegocioDoServicoDeveVirar400ComAMensagem() throws Exception {
        given(servicoDeUsuario.criar(any()))
                .willThrow(new RegraNegocioException("Já existe usuário com este login!"));

        mockMvc.perform(post("/usuarios")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"ativo":true,"login":"nathan","nome":"Nathan Lima","senha":"segredo"}"""))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.mensagem").value("Já existe usuário com este login!"));
    }
}
