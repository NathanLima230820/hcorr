package com.hcorr;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.core.env.Environment;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest
@ActiveProfiles("test")
class HcorrApplicationTests {

    @Autowired
    private Environment ambiente;

    @Test
    void contextoDeveSubir() {
    }

    @Test
    void testeDeveRodarNoPerfilTestEEmBancoDeMemoria() {
        assertThat(ambiente.getActiveProfiles()).containsExactly("test");
        assertThat(ambiente.getProperty("spring.datasource.url")).contains("h2:mem");
    }
}
