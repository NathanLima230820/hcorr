package com.hcorr.features.tabelascomissao.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.hcorr.features.tabelascomissao.dto.response.TabelaComissaoResponse;
import com.hcorr.features.tabelascomissao.dto.response.TabelaComissaoSelecaoResponse;
import com.hcorr.features.tabelascomissao.service.ServicoDeTabelaComissao;
import com.hcorr.shared.exception.RegraNegocioException;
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

@WebMvcTest(TabelaComissaoController.class)
@ActiveProfiles("test")
@WithMockUser
class TabelaComissaoControllerTest {

    private static final String VALIDA = """
            {"ativo":true,"nome":"Padrão Unimed","vigenciaInicio":"2027-01-01",
            "parcelas":[{"percentualCorretora":200.00,"percentualVendedor":100.00},
            {"percentualCorretora":2.00,"percentualVendedor":10.00}]}""";

    @MockitoBean
    private FonteDeAutoridades fonteDeAutoridades;

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ServicoDeTabelaComissao servicoDeTabelaComissao;

    @MockitoBean
    private ServicoDeToken servicoDeToken;

    @Test
    void criarDeveResponder201() throws Exception {
        given(servicoDeTabelaComissao.criar(any())).willReturn(new TabelaComissaoResponse(1L, true, "Padrão Unimed"));

        mockMvc.perform(post("/tabelas-comissao").contentType(MediaType.APPLICATION_JSON).content(VALIDA))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.nome").value("Padrão Unimed"));
    }

    @Test
    void soUmaLinhaDeveResponder400() throws Exception {
        mockMvc.perform(post("/tabelas-comissao")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"ativo":true,"nome":"X","vigenciaInicio":"2027-01-01",
                                "parcelas":[{"percentualCorretora":2.00,"percentualVendedor":10.00}]}"""))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos[0].campo").value("parcelas"));
    }

    @Test
    void percentualForaDoLimiteDeveResponder400() throws Exception {
        mockMvc.perform(post("/tabelas-comissao")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"ativo":true,"nome":"X","vigenciaInicio":"2027-01-01",
                                "parcelas":[{"percentualCorretora":1000.01,"percentualVendedor":10.00},
                                {"percentualCorretora":2.00,"percentualVendedor":100.01}]}"""))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.length()").value(2));
    }

    @Test
    void selecaoDeveDevolverIdENome() throws Exception {
        given(servicoDeTabelaComissao.selecao()).willReturn(List.of(new TabelaComissaoSelecaoResponse(1L, "Padrão")));

        mockMvc.perform(get("/tabelas-comissao/selecao"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].nome").value("Padrão"));
    }

    @Test
    void excluirEmUsoDeveResponder400ComAMensagem() throws Exception {
        doThrow(new RegraNegocioException(
                "Não é possível excluir: a tabela está vinculada a vendedores!"))
                .when(servicoDeTabelaComissao).excluir(1L);

        mockMvc.perform(delete("/tabelas-comissao/1"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.mensagem").value("Não é possível excluir: a tabela está vinculada a vendedores!"));
        verify(servicoDeTabelaComissao).excluir(1L);
    }
}
