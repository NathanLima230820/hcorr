package com.hcorr.features.status.service;

import static org.assertj.core.api.Assertions.assertThat;

import com.hcorr.features.status.dto.response.StatusResponse;
import org.junit.jupiter.api.Test;
import org.springframework.mock.env.MockEnvironment;

class ServicoDeStatusTest {

    @Test
    void deveLerAplicacaoEVersaoDoAmbiente() {
        MockEnvironment ambiente = new MockEnvironment();
        ambiente.setProperty("spring.application.name", "hcorr");
        ambiente.setProperty("hcorr.versao", "1.0.0");
        ambiente.setActiveProfiles("dev");

        StatusResponse resposta = new ServicoDeStatus(ambiente).consultar();

        assertThat(resposta.aplicacao()).isEqualTo("hcorr");
        assertThat(resposta.versao()).isEqualTo("1.0.0");
        assertThat(resposta.perfil()).isEqualTo("dev");
        assertThat(resposta.instante()).isNotNull();
    }

    @Test
    void semPerfilAtivoDeveInformarIndefinido() {
        StatusResponse resposta = new ServicoDeStatus(new MockEnvironment()).consultar();

        assertThat(resposta.perfil()).isEqualTo("indefinido");
        assertThat(resposta.versao()).isEqualTo("indefinida");
    }
}
