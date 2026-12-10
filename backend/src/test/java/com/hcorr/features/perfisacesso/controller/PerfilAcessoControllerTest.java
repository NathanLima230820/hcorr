package com.hcorr.features.perfisacesso.controller;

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

import com.hcorr.common.entity.Menu;
import com.hcorr.features.perfisacesso.dto.request.PerfilAcessoRequest;
import com.hcorr.features.perfisacesso.dto.response.PerfilAcessoEditarResponse;
import com.hcorr.features.perfisacesso.dto.response.PerfilAcessoListarResponse;
import com.hcorr.features.perfisacesso.dto.response.PerfilAcessoResponse;
import com.hcorr.features.perfisacesso.dto.response.PerfilAcessoSelecaoResponse;
import com.hcorr.features.perfisacesso.dto.response.PermissaoResponse;
import com.hcorr.features.perfisacesso.filter.PerfilAcessoFilter;
import com.hcorr.features.perfisacesso.service.ServicoDePerfilAcesso;
import com.hcorr.shared.dto.PaginaResponse;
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

@WebMvcTest(PerfilAcessoController.class)
@ActiveProfiles("test")
@WithMockUser(authorities = {
        "PERFIS_ACESSO:ACESSO", "PERFIS_ACESSO:ALTERACAO", "PERFIS_ACESSO:EXCLUSAO", "PERFIS_ACESSO:INCLUSAO",
        "PERFIS_ACESSO:LEITURA"})
class PerfilAcessoControllerTest {

    private static final String CORPO_VALIDO = """
            {"ativo":true,"nome":"Vendedor","permissoes":[
            {"alteracao":false,"exclusao":false,"inclusao":true,"leitura":true,"menu":"PLANOS"}]}""";

    @MockitoBean
    private FonteDeAutoridades fonteDeAutoridades;

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ServicoDePerfilAcesso servicoDePerfilAcesso;

    @MockitoBean
    private ServicoDeToken servicoDeToken;

    @Test
    void listarDeveDevolverEnvelopeDePagina() throws Exception {
        given(servicoDePerfilAcesso.listar(any(), any())).willReturn(new PaginaResponse<>(
                List.of(new PerfilAcessoListarResponse(5L, true, "Vendedor")), 0, 100, 1, true));

        mockMvc.perform(get("/perfis-acesso").param("apenasAtivos", "true").param("termo", "vend"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.conteudo[0].nome").value("Vendedor"));

        verify(servicoDePerfilAcesso).listar(eq(new PerfilAcessoFilter(true, "vend")), any(Pageable.class));
    }

    @Test
    void selecaoDeveDevolverIdENome() throws Exception {
        given(servicoDePerfilAcesso.selecao()).willReturn(List.of(new PerfilAcessoSelecaoResponse(5L, "Vendedor")));

        mockMvc.perform(get("/perfis-acesso/selecao"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].nome").value("Vendedor"));
    }

    @Test
    void editarDeveDevolverAsPermissoesPorMenu() throws Exception {
        given(servicoDePerfilAcesso.editar(5L)).willReturn(new PerfilAcessoEditarResponse(5L, true, "Vendedor",
                List.of(new PermissaoResponse(false, false, true, true, Menu.PLANOS))));

        mockMvc.perform(get("/perfis-acesso/5/editar"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.permissoes[0].menu").value("PLANOS"))
                .andExpect(jsonPath("$.permissoes[0].inclusao").value(true));
    }

    @Test
    void criarDeveResponder201() throws Exception {
        given(servicoDePerfilAcesso.criar(any())).willReturn(new PerfilAcessoResponse(5L, true, "Vendedor"));

        mockMvc.perform(post("/perfis-acesso").contentType(MediaType.APPLICATION_JSON).content(CORPO_VALIDO))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(5));
    }

    @Test
    void criarSemNomeDeveResponder400ComOCampoCriticado() throws Exception {
        mockMvc.perform(post("/perfis-acesso")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"ativo":true,"nome":" ","permissoes":[]}"""))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos[0].campo").value("nome"));
    }

    @Test
    void menuDesconhecidoDeveResponder400() throws Exception {
        mockMvc.perform(post("/perfis-acesso")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"ativo":true,"nome":"Vendedor","permissoes":[{"menu":"CLIENTES"}]}"""))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.mensagem").value("Não foi possível ler os dados enviados!"));
    }

    @Test
    void atualizarDeveUsarOIdDoPath() throws Exception {
        given(servicoDePerfilAcesso.atualizar(eq(5L), any())).willReturn(new PerfilAcessoResponse(5L, true, "Vendedor"));

        mockMvc.perform(put("/perfis-acesso/5").contentType(MediaType.APPLICATION_JSON).content(CORPO_VALIDO))
                .andExpect(status().isOk());

        verify(servicoDePerfilAcesso).atualizar(eq(5L), any(PerfilAcessoRequest.class));
    }

    @Test
    void excluirDeveResponder204() throws Exception {
        mockMvc.perform(delete("/perfis-acesso/5"))
                .andExpect(status().isNoContent());

        verify(servicoDePerfilAcesso).excluir(5L);
    }
}
