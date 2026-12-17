package com.hcorr.features.tabelaspreco.controller;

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
import com.hcorr.features.tabelaspreco.dto.request.TabelaPrecoRequest;
import com.hcorr.features.tabelaspreco.dto.response.PlanoDaTabelaResponse;
import com.hcorr.features.tabelaspreco.dto.response.TabelaPrecoListarResponse;
import com.hcorr.features.tabelaspreco.dto.response.TabelaPrecoResponse;
import com.hcorr.features.tabelaspreco.filter.TabelaPrecoFilter;
import com.hcorr.features.tabelaspreco.service.ServicoDeTabelaPreco;
import com.hcorr.shared.dto.PaginaResponse;
import com.hcorr.shared.security.FonteDeAutoridades;
import com.hcorr.shared.security.ServicoDeToken;
import java.time.LocalDate;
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

@WebMvcTest(TabelaPrecoController.class)
@ActiveProfiles("test")
@WithMockUser
class TabelaPrecoControllerTest {

    private static final String CORPO_VALIDO = """
            {"ativo":true,"nome":"Compulsório","operadoraId":1,"planoIds":[10],"vigenciaInicio":"2027-01-01",
            "faixas":[{"idadeInicial":0,"idadeFinal":null,"valores":[{"planoId":10,"valor":281.81}]}]}""";

    @MockitoBean
    private FonteDeAutoridades fonteDeAutoridades;

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ServicoDeTabelaPreco servicoDeTabelaPreco;

    @MockitoBean
    private ServicoDeToken servicoDeToken;

    @Test
    void listarDeveMontarOFiltroEDevolverAVigenciaEmIso() throws Exception {
        given(servicoDeTabelaPreco.listar(any(), any())).willReturn(new PaginaResponse<>(List.of(
                new TabelaPrecoListarResponse(5L, true, "Compulsório", "Unimed", null, LocalDate.of(2027, 1, 1))),
                0, 100, 1, true));

        mockMvc.perform(get("/tabelas-preco").param("apenasAtivos", "true").param("termo", "unimed"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.conteudo[0].vigenciaInicio").value("2027-01-01"))
                .andExpect(jsonPath("$.conteudo[0].operadoraNome").value("Unimed"));

        verify(servicoDeTabelaPreco).listar(eq(new TabelaPrecoFilter(true, "unimed")), any(Pageable.class));
    }

    @Test
    void planosDeveExigirAOperadora() throws Exception {
        given(servicoDeTabelaPreco.planosDaOperadora(1L)).willReturn(List.of(
                new PlanoDaTabelaResponse(10L, Acomodacao.ENFERMARIA, true, "485100205", "Regional")));

        mockMvc.perform(get("/tabelas-preco/planos").param("operadoraId", "1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].acomodacao").value("ENFERMARIA"));
        mockMvc.perform(get("/tabelas-preco/planos"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.mensagem").value("Informe o parâmetro 'operadoraId'!"));
    }

    @Test
    void criarDeveResponder201() throws Exception {
        given(servicoDeTabelaPreco.criar(any())).willReturn(new TabelaPrecoResponse(5L, true, "Compulsório", 1L));

        mockMvc.perform(post("/tabelas-preco").contentType(MediaType.APPLICATION_JSON).content(CORPO_VALIDO))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(5));
    }

    @Test
    void valorNegativoOuComTresCasasDeveResponder400() throws Exception {
        mockMvc.perform(post("/tabelas-preco").contentType(MediaType.APPLICATION_JSON)
                        .content(CORPO_VALIDO.replace("281.81", "-1")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos[0].mensagem").value("o valor não pode ser negativo"));
        mockMvc.perform(post("/tabelas-preco").contentType(MediaType.APPLICATION_JSON)
                        .content(CORPO_VALIDO.replace("281.81", "281.815")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos[0].mensagem").value("o valor deve ter até 2 casas decimais"));
    }

    @Test
    void semPlanosOuSemVigenciaDeveResponder400() throws Exception {
        mockMvc.perform(post("/tabelas-preco").contentType(MediaType.APPLICATION_JSON)
                        .content(CORPO_VALIDO.replace("\"planoIds\":[10]", "\"planoIds\":[]")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos[0].campo").value("planoIds"));
        mockMvc.perform(post("/tabelas-preco").contentType(MediaType.APPLICATION_JSON)
                        .content(CORPO_VALIDO.replace("\"vigenciaInicio\":\"2027-01-01\",", "")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos[0].campo").value("vigenciaInicio"));
    }

    @Test
    void atualizarEExcluirDevemUsarOIdDoPath() throws Exception {
        mockMvc.perform(put("/tabelas-preco/5").contentType(MediaType.APPLICATION_JSON).content(CORPO_VALIDO))
                .andExpect(status().isOk());
        mockMvc.perform(delete("/tabelas-preco/5"))
                .andExpect(status().isNoContent());

        verify(servicoDeTabelaPreco).atualizar(eq(5L), any(TabelaPrecoRequest.class));
        verify(servicoDeTabelaPreco).excluir(5L);
    }
}
