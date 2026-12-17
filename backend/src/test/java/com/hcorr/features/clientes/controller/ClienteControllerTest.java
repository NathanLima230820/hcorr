package com.hcorr.features.clientes.controller;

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

import com.hcorr.common.entity.Sexo;
import com.hcorr.common.entity.TipoDePessoa;
import com.hcorr.features.clientes.dto.request.ClienteRequest;
import com.hcorr.features.clientes.dto.response.ClienteEditarResponse;
import com.hcorr.features.clientes.dto.response.ClienteListarResponse;
import com.hcorr.features.clientes.dto.response.ClienteResponse;
import com.hcorr.features.clientes.filter.ClienteFilter;
import com.hcorr.features.clientes.service.ServicoDeCliente;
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

@WebMvcTest(ClienteController.class)
@ActiveProfiles("test")
@WithMockUser
class ClienteControllerTest {

    private static final String CORPO_VALIDO = """
            {"ativo":true,"dataNascimento":"1990-05-10","documento":"52998224725","nome":"Mariana Souza",
            "sexo":"FEMININO","tipo":"PESSOA_FISICA"}""";

    @MockitoBean
    private FonteDeAutoridades fonteDeAutoridades;

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ServicoDeCliente servicoDeCliente;

    @MockitoBean
    private ServicoDeToken servicoDeToken;

    @Test
    void listarDeveDevolverEnvelopeEMontarOFiltro() throws Exception {
        given(servicoDeCliente.listar(any(), any())).willReturn(new PaginaResponse<>(List.of(
                new ClienteListarResponse(1L, true, "São Paulo", "52998224725", "Mariana Souza",
                        TipoDePessoa.PESSOA_FISICA, "SP")), 0, 100, 1, true));

        mockMvc.perform(get("/clientes").param("apenasAtivos", "true").param("termo", "mari"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.conteudo[0].tipo").value("PESSOA_FISICA"))
                .andExpect(jsonPath("$.conteudo[0].uf").value("SP"));

        verify(servicoDeCliente).listar(eq(new ClienteFilter(true, "mari")), any(Pageable.class));
    }

    @Test
    void editarDeveDevolverADataEmIso() throws Exception {
        given(servicoDeCliente.editar(7L)).willReturn(new ClienteEditarResponse(7L, true, null, null, null, null,
                null, LocalDate.of(1990, 5, 10), "52998224725", null, null, "Mariana Souza", null, null, null,
                Sexo.FEMININO, null, TipoDePessoa.PESSOA_FISICA, null, null));

        mockMvc.perform(get("/clientes/7/editar"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.dataNascimento").value("1990-05-10"))
                .andExpect(jsonPath("$.sexo").value("FEMININO"));
    }

    @Test
    void criarDeveResponder201() throws Exception {
        given(servicoDeCliente.criar(any())).willReturn(
                new ClienteResponse(7L, true, "52998224725", "Mariana Souza", TipoDePessoa.PESSOA_FISICA));

        mockMvc.perform(post("/clientes").contentType(MediaType.APPLICATION_JSON).content(CORPO_VALIDO))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(7));
    }

    @Test
    void semTipoDeveResponder400ComOCampoCriticado() throws Exception {
        mockMvc.perform(post("/clientes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"ativo":true,"documento":"52998224725","nome":"Mariana Souza"}"""))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos[0].campo").value("tipo"))
                .andExpect(jsonPath("$.campos[0].mensagem").value("selecione pessoa física ou jurídica"));
    }

    @Test
    void dataInvalidaOuEmailInvalidoDevemResponder400() throws Exception {
        mockMvc.perform(post("/clientes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"ativo":true,"dataNascimento":"31/02/1990","documento":"52998224725",
                                "nome":"Mariana","tipo":"PESSOA_FISICA"}"""))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.mensagem").value("Não foi possível ler os dados enviados!"));

        mockMvc.perform(post("/clientes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"ativo":true,"documento":"52998224725","email":"sem-arroba","nome":"Mariana",
                                "tipo":"PESSOA_FISICA"}"""))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos[0].campo").value("email"));
    }

    @Test
    void atualizarEExcluirDevemUsarOIdDoPath() throws Exception {
        mockMvc.perform(put("/clientes/7").contentType(MediaType.APPLICATION_JSON).content(CORPO_VALIDO))
                .andExpect(status().isOk());
        mockMvc.perform(delete("/clientes/7"))
                .andExpect(status().isNoContent());

        verify(servicoDeCliente).atualizar(eq(7L), any(ClienteRequest.class));
        verify(servicoDeCliente).excluir(7L);
    }
}
