package com.hcorr.features.enderecos.controller;

import static org.mockito.BDDMockito.given;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.hcorr.features.enderecos.dto.response.EnderecoResponse;
import com.hcorr.features.enderecos.service.ServicoDeEndereco;
import com.hcorr.shared.exception.ServicoExternoIndisponivelException;
import com.hcorr.shared.security.FonteDeAutoridades;
import com.hcorr.shared.security.ServicoDeToken;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(EnderecoController.class)
@ActiveProfiles("test")
@WithMockUser
class EnderecoControllerTest {

    @MockitoBean
    private FonteDeAutoridades fonteDeAutoridades;

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ServicoDeEndereco servicoDeEndereco;

    @MockitoBean
    private ServicoDeToken servicoDeToken;

    @Test
    void deveDevolverOEnderecoDoCep() throws Exception {
        given(servicoDeEndereco.buscarPorCep("01310100")).willReturn(
                new EnderecoResponse("Bela Vista", "01310100", "São Paulo", null, "Avenida Paulista", "SP"));

        mockMvc.perform(get("/enderecos/cep/01310100"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.cidade").value("São Paulo"))
                .andExpect(jsonPath("$.uf").value("SP"));
    }

    @Test
    void servicoExternoForaDoArDeveResponder503ComAMensagem() throws Exception {
        given(servicoDeEndereco.buscarPorCep("01310100")).willThrow(new ServicoExternoIndisponivelException(
                "Não foi possível buscar o CEP. Preencha o endereço manualmente!"));

        mockMvc.perform(get("/enderecos/cep/01310100"))
                .andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.mensagem").value("Não foi possível buscar o CEP. Preencha o endereço manualmente!"));
    }
}
