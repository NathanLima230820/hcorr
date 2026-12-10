package com.hcorr.features.operadoras.controller;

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

import com.hcorr.features.operadoras.dto.request.OperadoraRequest;
import com.hcorr.features.operadoras.dto.response.OperadoraEditarResponse;
import com.hcorr.features.operadoras.dto.response.OperadoraListarResponse;
import com.hcorr.features.operadoras.dto.response.OperadoraResponse;
import com.hcorr.features.operadoras.dto.response.OperadoraSelecaoResponse;
import com.hcorr.features.operadoras.filter.OperadoraFilter;
import com.hcorr.features.operadoras.service.ServicoDeOperadora;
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

@WebMvcTest(OperadoraController.class)
@ActiveProfiles("test")
@WithMockUser
class OperadoraControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ServicoDeOperadora servicoDeOperadora;

    @MockitoBean
    private FonteDeAutoridades fonteDeAutoridades;

    @MockitoBean
    private ServicoDeToken servicoDeToken;

    @Test
    void listarDeveDevolverEnvelopeDePaginaEmPortugues() throws Exception {
        given(servicoDeOperadora.listar(any(), any())).willReturn(new PaginaResponse<>(
                List.of(new OperadoraListarResponse(1L, true, "11222333000181", "301000", "Unimed Nacional")),
                0, 100, 1, true));

        mockMvc.perform(get("/operadoras"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.total").value(1))
                .andExpect(jsonPath("$.pagina").value(0))
                .andExpect(jsonPath("$.tamanho").value(100))
                .andExpect(jsonPath("$.ultima").value(true))
                .andExpect(jsonPath("$.conteudo[0].nome").value("Unimed Nacional"))
                .andExpect(jsonPath("$.conteudo[0].cnpj").value("11222333000181"))
                .andExpect(jsonPath("$.conteudo[0].codigoAns").value("301000"));
    }

    @Test
    void listarDeveMontarOFiltroComOsParametrosDaUrl() throws Exception {
        given(servicoDeOperadora.listar(any(), any()))
                .willReturn(new PaginaResponse<>(List.of(), 0, 100, 0, true));

        mockMvc.perform(get("/operadoras").param("apenasAtivos", "true").param("termo", "unimed"))
                .andExpect(status().isOk());

        verify(servicoDeOperadora).listar(eq(new OperadoraFilter(true, "unimed")), any(Pageable.class));
    }

    @Test
    void selecaoDeveDevolverApenasIdENome() throws Exception {
        given(servicoDeOperadora.selecao())
                .willReturn(List.of(new OperadoraSelecaoResponse(1L, "Unimed Nacional")));

        mockMvc.perform(get("/operadoras/selecao"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(1))
                .andExpect(jsonPath("$[0].nome").value("Unimed Nacional"))
                .andExpect(jsonPath("$[0].cnpj").doesNotExist());
    }

    @Test
    void editarDeveDevolverOsDadosDaOperadora() throws Exception {
        given(servicoDeOperadora.editar(7L))
                .willReturn(new OperadoraEditarResponse(7L, true, "11222333000181", "301000", "Unimed Nacional"));

        mockMvc.perform(get("/operadoras/7/editar"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(7))
                .andExpect(jsonPath("$.nome").value("Unimed Nacional"));
    }

    @Test
    void criarDeveResponder201ComAOperadoraCriada() throws Exception {
        given(servicoDeOperadora.criar(any()))
                .willReturn(new OperadoraResponse(7L, true, "11222333000181", "301000", "Unimed Nacional"));

        mockMvc.perform(post("/operadoras")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"ativo":true,"cnpj":"11222333000181","codigoAns":"301000","nome":"Unimed Nacional"}"""))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(7));
    }

    @Test
    void criarSemNomeDeveResponder400ComOCampoCriticado() throws Exception {
        mockMvc.perform(post("/operadoras")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"ativo":true,"cnpj":"11222333000181","codigoAns":"301000","nome":"  "}"""))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.mensagem").value("Verifique os campos informados!"))
                .andExpect(jsonPath("$.campos[0].campo").value("nome"))
                .andExpect(jsonPath("$.campos[0].mensagem").value("informe o nome"));
    }

    @Test
    void cnpjInvalidoDeveResponder400() throws Exception {
        mockMvc.perform(post("/operadoras")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"ativo":true,"cnpj":"11111111111111","codigoAns":"301000","nome":"Unimed"}"""))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos[0].campo").value("cnpj"));
    }

    @Test
    void codigoAnsComLetraDeveResponder400() throws Exception {
        mockMvc.perform(post("/operadoras")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"ativo":true,"cnpj":"11222333000181","codigoAns":"30A000","nome":"Unimed"}"""))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos[0].campo").value("codigoAns"));
    }

    @Test
    void atualizarDeveChamarOServicoComOIdDoPath() throws Exception {
        given(servicoDeOperadora.atualizar(eq(7L), any()))
                .willReturn(new OperadoraResponse(7L, true, "11222333000181", "301000", "Unimed Nacional"));

        mockMvc.perform(put("/operadoras/7")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"ativo":true,"cnpj":"11222333000181","codigoAns":"301000","nome":"Unimed Nacional"}"""))
                .andExpect(status().isOk());

        verify(servicoDeOperadora).atualizar(eq(7L), any(OperadoraRequest.class));
    }

    @Test
    void excluirDeveResponder204() throws Exception {
        mockMvc.perform(delete("/operadoras/7"))
                .andExpect(status().isNoContent());

        verify(servicoDeOperadora).excluir(7L);
    }

    @Test
    void regraDeNegocioDoServicoDeveVirar400ComAMensagem() throws Exception {
        given(servicoDeOperadora.criar(any()))
                .willThrow(new RegraNegocioException("Já existe operadora com este CNPJ!"));

        mockMvc.perform(post("/operadoras")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"ativo":true,"cnpj":"11222333000181","codigoAns":"301000","nome":"Unimed Nacional"}"""))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.mensagem").value("Já existe operadora com este CNPJ!"));
    }
}
