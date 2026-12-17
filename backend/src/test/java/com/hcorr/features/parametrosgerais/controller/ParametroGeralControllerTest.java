package com.hcorr.features.parametrosgerais.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.hcorr.features.parametrosgerais.dto.response.ParametroGeralEditarResponse;
import com.hcorr.features.parametrosgerais.dto.response.ParametroGeralResponse;
import com.hcorr.features.parametrosgerais.service.ServicoDeParametroGeral;
import com.hcorr.shared.security.FonteDeAutoridades;
import com.hcorr.shared.security.ServicoDeToken;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(ParametroGeralController.class)
@ActiveProfiles("test")
@WithMockUser
class ParametroGeralControllerTest {

    @MockitoBean
    private FonteDeAutoridades fonteDeAutoridades;

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ServicoDeParametroGeral servicoDeParametroGeral;

    @MockitoBean
    private ServicoDeToken servicoDeToken;

    @Test
    void editarDeveDevolverSoSeASenhaPadraoFoiDefinida() throws Exception {
        given(servicoDeParametroGeral.editar()).willReturn(new ParametroGeralEditarResponse(true));

        mockMvc.perform(get("/parametros-gerais/editar"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.senhaPadraoVendedorDefinida").value(true))
                .andExpect(jsonPath("$.senhaPadraoVendedor").doesNotExist());
    }

    @Test
    void atualizarDeveResponder200() throws Exception {
        given(servicoDeParametroGeral.atualizar(any())).willReturn(new ParametroGeralResponse(1L, true));

        mockMvc.perform(put("/parametros-gerais")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"senhaPadraoVendedor":"padrao123"}"""))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.senhaPadraoVendedorDefinida").value(true));
    }

    @Test
    void senhaPadraoCurtaDeveResponder400ComOCampoCriticado() throws Exception {
        mockMvc.perform(put("/parametros-gerais")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"senhaPadraoVendedor":"123"}"""))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos[0].campo").value("senhaPadraoVendedor"));
    }
}
