package com.hcorr.features.vendedores.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.hcorr.features.vendedores.dto.response.VendedorEditarResponse;
import com.hcorr.features.vendedores.dto.response.VendedorResponse;
import com.hcorr.features.vendedores.service.ServicoDeVendedor;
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

@WebMvcTest(VendedorController.class)
@ActiveProfiles("test")
@WithMockUser
class VendedorControllerTest {

    @MockitoBean
    private FonteDeAutoridades fonteDeAutoridades;

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ServicoDeToken servicoDeToken;

    @MockitoBean
    private ServicoDeVendedor servicoDeVendedor;

    @Test
    void criarDeveResponder201ComOLoginGerado() throws Exception {
        given(servicoDeVendedor.criar(any())).willReturn(new VendedorResponse(4L, true, "nlima", "Nathan Lima"));

        mockMvc.perform(post("/vendedores")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"ativo":true,"cpf":"52998224725","nome":"Nathan Lima"}"""))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.login").value("nlima"));
    }

    @Test
    void criarSemNomeOuComEmailInvalidoDeveResponder400() throws Exception {
        mockMvc.perform(post("/vendedores")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"ativo":true,"cpf":"52998224725","email":"sem-arroba","nome":" "}"""))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos[0].campo").value("email"))
                .andExpect(jsonPath("$.campos[1].campo").value("nome"));
    }

    @Test
    void editarDeveDevolverOsDadosDePagamento() throws Exception {
        given(servicoDeVendedor.editar(4L)).willReturn(new VendedorEditarResponse(4L, "1234", true, 1L,
                "341 - Itaú", List.of(), "56789-0", "52998224725", null, "nlima", "Nathan Lima", "chave", null));

        mockMvc.perform(get("/vendedores/4/editar"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.bancoId").value(1))
                .andExpect(jsonPath("$.agencia").value("1234"))
                .andExpect(jsonPath("$.pix").value("chave"))
                .andExpect(jsonPath("$.senha").doesNotExist());
    }
}
