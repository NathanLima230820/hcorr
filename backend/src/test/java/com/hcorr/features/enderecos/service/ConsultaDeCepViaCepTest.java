package com.hcorr.features.enderecos.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withBadRequest;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withServerError;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

import com.hcorr.features.enderecos.dto.response.EnderecoResponse;
import com.hcorr.shared.exception.ServicoExternoIndisponivelException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

class ConsultaDeCepViaCepTest {

    private ConsultaDeCepViaCep consulta;

    private MockRestServiceServer servidor;

    @BeforeEach
    void preparar() {
        RestClient.Builder construtor = RestClient.builder().baseUrl("https://viacep.teste/ws");
        servidor = MockRestServiceServer.bindTo(construtor).build();
        consulta = new ConsultaDeCepViaCep(construtor.build());
    }

    @Test
    void cepEncontradoDeveVirarEnderecoComCidadeEUf() {
        servidor.expect(requestTo("https://viacep.teste/ws/01310100/json/"))
                .andRespond(withSuccess("""
                        {"cep":"01310-100","logradouro":"Avenida Paulista","complemento":"de 612 a 1510 - lado par",
                        "bairro":"Bela Vista","localidade":"São Paulo","uf":"SP","ibge":"3550308","ddd":"11"}""",
                        MediaType.APPLICATION_JSON));

        EnderecoResponse endereco = consulta.buscar("01310100").orElseThrow();

        assertThat(endereco.cep()).isEqualTo("01310100");
        assertThat(endereco.logradouro()).isEqualTo("Avenida Paulista");
        assertThat(endereco.bairro()).isEqualTo("Bela Vista");
        assertThat(endereco.cidade()).isEqualTo("São Paulo");
        assertThat(endereco.uf()).isEqualTo("SP");
        servidor.verify();
    }

    @Test
    void cepInexistenteDeveVirarVazio() {
        servidor.expect(requestTo("https://viacep.teste/ws/99999999/json/"))
                .andRespond(withSuccess("{\"erro\": \"true\"}", MediaType.APPLICATION_JSON));

        assertThat(consulta.buscar("99999999")).isEmpty();
    }

    @Test
    void respostaDeCepMalFormadoDeveVirarVazio() {
        servidor.expect(requestTo("https://viacep.teste/ws/00000000/json/")).andRespond(withBadRequest());

        assertThat(consulta.buscar("00000000")).isEmpty();
    }

    @Test
    void falhaDoServicoDeveAvisarParaPreencherManualmente() {
        servidor.expect(requestTo("https://viacep.teste/ws/01310100/json/")).andRespond(withServerError());

        assertThatThrownBy(() -> consulta.buscar("01310100"))
                .isInstanceOf(ServicoExternoIndisponivelException.class)
                .hasMessage("Não foi possível buscar o CEP. Preencha o endereço manualmente!");
    }
}
