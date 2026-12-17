package com.hcorr.features.bancos.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.hcorr.features.bancos.dto.response.BancoResponse;
import com.hcorr.features.bancos.dto.response.BancoSelecaoResponse;
import com.hcorr.features.bancos.service.ServicoDeBanco;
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

@WebMvcTest(BancoController.class)
@ActiveProfiles("test")
@WithMockUser
class BancoControllerTest {

    @MockitoBean
    private FonteDeAutoridades fonteDeAutoridades;

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ServicoDeBanco servicoDeBanco;

    @MockitoBean
    private ServicoDeToken servicoDeToken;

    @Test
    void criarDeveResponder201() throws Exception {
        given(servicoDeBanco.criar(any())).willReturn(new BancoResponse(1L, true, "341", "Itaú"));

        mockMvc.perform(post("/bancos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"ativo":true,"codigo":"341","nome":"Itaú"}"""))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.codigo").value("341"));
    }

    @Test
    void codigoSemTresDigitosDeveResponder400() throws Exception {
        mockMvc.perform(post("/bancos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"ativo":true,"codigo":"34","nome":"Itaú"}"""))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos[0].campo").value("codigo"));
    }

    @Test
    void selecaoDeveDevolverIdCodigoENome() throws Exception {
        given(servicoDeBanco.selecao()).willReturn(List.of(new BancoSelecaoResponse(1L, "341", "Itaú")));

        mockMvc.perform(get("/bancos/selecao"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].codigo").value("341"))
                .andExpect(jsonPath("$[0].ativo").doesNotExist());
    }
}
