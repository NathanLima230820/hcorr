package com.hcorr.features.status.controller;

import static org.mockito.BDDMockito.given;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.hcorr.features.status.dto.response.StatusResponse;
import com.hcorr.features.status.service.ServicoDeStatus;
import com.hcorr.shared.security.FonteDeAutoridades;
import com.hcorr.shared.security.ServicoDeToken;
import java.time.LocalDateTime;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(StatusController.class)
@ActiveProfiles("test")
@WithMockUser
class StatusControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ServicoDeStatus servicoDeStatus;

    @MockitoBean
    private FonteDeAutoridades fonteDeAutoridades;

    @MockitoBean
    private ServicoDeToken servicoDeToken;

    @Test
    void deveDevolverAplicacaoVersaoEPerfilEmJson() throws Exception {
        given(servicoDeStatus.consultar()).willReturn(
                new StatusResponse("hcorr", LocalDateTime.of(2026, 12, 3, 8, 30), "dev", "1.0.0"));

        mockMvc.perform(get("/status"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.aplicacao").value("hcorr"))
                .andExpect(jsonPath("$.instante").value("2026-12-03T08:30:00"))
                .andExpect(jsonPath("$.perfil").value("dev"))
                .andExpect(jsonPath("$.versao").value("1.0.0"));
    }
}
