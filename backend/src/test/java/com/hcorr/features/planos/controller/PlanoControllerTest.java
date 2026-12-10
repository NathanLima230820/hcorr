package com.hcorr.features.planos.controller;

import static org.assertj.core.api.Assertions.assertThat;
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

import com.hcorr.common.entity.Acomodacao;
import com.hcorr.features.planos.dto.request.PlanoRequest;
import com.hcorr.features.planos.dto.response.PlanoEditarResponse;
import com.hcorr.features.planos.dto.response.PlanoListarResponse;
import com.hcorr.features.planos.dto.response.PlanoResponse;
import com.hcorr.features.planos.filter.PlanoFilter;
import com.hcorr.features.planos.service.ServicoDePlano;
import com.hcorr.shared.dto.PaginaResponse;
import com.hcorr.shared.security.FonteDeAutoridades;
import com.hcorr.shared.security.ServicoDeToken;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(PlanoController.class)
@ActiveProfiles("test")
@WithMockUser
class PlanoControllerTest {

    private static final String CORPO_VALIDO = """
            {"acomodacao":"APARTAMENTO","ativo":true,"codigoAns":"471234561","nome":"Essencial","operadoraId":1}""";

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ServicoDePlano servicoDePlano;

    @MockitoBean
    private FonteDeAutoridades fonteDeAutoridades;

    @MockitoBean
    private ServicoDeToken servicoDeToken;

    @Test
    void listarDeveDevolverEnvelopeComONomeDaOperadoraEAAcomodacao() throws Exception {
        given(servicoDePlano.listar(any(), any())).willReturn(new PaginaResponse<>(
                List.of(new PlanoListarResponse(5L, Acomodacao.APARTAMENTO, true, "471234561", "Essencial",
                        "Unimed Nacional")),
                0, 100, 1, true));

        mockMvc.perform(get("/planos"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.total").value(1))
                .andExpect(jsonPath("$.conteudo[0].nome").value("Essencial"))
                .andExpect(jsonPath("$.conteudo[0].acomodacao").value("APARTAMENTO"))
                .andExpect(jsonPath("$.conteudo[0].operadoraNome").value("Unimed Nacional"));
    }

    @Test
    void listarDeveMontarOFiltroComOsParametrosDaUrl() throws Exception {
        given(servicoDePlano.listar(any(), any()))
                .willReturn(new PaginaResponse<>(List.of(), 0, 100, 0, true));

        mockMvc.perform(get("/planos").param("apenasAtivos", "true").param("termo", "essencial"))
                .andExpect(status().isOk());

        verify(servicoDePlano).listar(eq(new PlanoFilter(true, "essencial")), any(Pageable.class));
    }

    @Test
    void editarDeveDevolverAOperadoraEAAcomodacaoDoPlano() throws Exception {
        given(servicoDePlano.editar(5L)).willReturn(new PlanoEditarResponse(
                5L, Acomodacao.ENFERMARIA, true, "471234561", "Essencial", 1L, "Unimed Nacional"));

        mockMvc.perform(get("/planos/5/editar"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.acomodacao").value("ENFERMARIA"))
                .andExpect(jsonPath("$.operadoraId").value(1))
                .andExpect(jsonPath("$.operadoraNome").value("Unimed Nacional"));
    }

    @Test
    void criarDeveResponder201ELerAAcomodacao() throws Exception {
        given(servicoDePlano.criar(any()))
                .willReturn(new PlanoResponse(5L, Acomodacao.APARTAMENTO, true, "471234561", "Essencial", 1L));

        mockMvc.perform(post("/planos").contentType(MediaType.APPLICATION_JSON).content(CORPO_VALIDO))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(5))
                .andExpect(jsonPath("$.acomodacao").value("APARTAMENTO"));

        ArgumentCaptor<PlanoRequest> capturada = ArgumentCaptor.forClass(PlanoRequest.class);
        verify(servicoDePlano).criar(capturada.capture());
        assertThat(capturada.getValue().acomodacao()).isEqualTo(Acomodacao.APARTAMENTO);
    }

    @Test
    void criarSemAcomodacaoDeveResponder400ComOCampoCriticado() throws Exception {
        mockMvc.perform(post("/planos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"ativo":true,"codigoAns":"471234561","nome":"Essencial","operadoraId":1}"""))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos[0].campo").value("acomodacao"))
                .andExpect(jsonPath("$.campos[0].mensagem").value("selecione a acomodação"));
    }

    @Test
    void acomodacaoDesconhecidaDeveResponder400() throws Exception {
        mockMvc.perform(post("/planos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"acomodacao":"SUITE","ativo":true,"codigoAns":"471234561","nome":"Essencial","operadoraId":1}"""))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.mensagem").value("Não foi possível ler os dados enviados!"));
    }

    @Test
    void criarSemOperadoraDeveResponder400ComOCampoCriticado() throws Exception {
        mockMvc.perform(post("/planos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"acomodacao":"ENFERMARIA","ativo":true,"codigoAns":"471234561","nome":"Essencial"}"""))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos[0].campo").value("operadoraId"))
                .andExpect(jsonPath("$.campos[0].mensagem").value("selecione a operadora"));
    }

    @Test
    void codigoAnsComLetraDeveResponder400() throws Exception {
        mockMvc.perform(post("/planos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"acomodacao":"ENFERMARIA","ativo":true,"codigoAns":"47A","nome":"Essencial","operadoraId":1}"""))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos[0].campo").value("codigoAns"));
    }

    @Test
    void atualizarDeveChamarOServicoComOIdDoPath() throws Exception {
        given(servicoDePlano.atualizar(eq(5L), any()))
                .willReturn(new PlanoResponse(5L, Acomodacao.APARTAMENTO, true, "471234561", "Essencial", 1L));

        mockMvc.perform(put("/planos/5").contentType(MediaType.APPLICATION_JSON).content(CORPO_VALIDO))
                .andExpect(status().isOk());

        verify(servicoDePlano).atualizar(eq(5L), any(PlanoRequest.class));
    }

    @Test
    void excluirDeveResponder204() throws Exception {
        mockMvc.perform(delete("/planos/5"))
                .andExpect(status().isNoContent());

        verify(servicoDePlano).excluir(5L);
    }
}
