package com.hcorr.shared.util;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class DocumentoBrasileiroTest {

    @Test
    void cpfComDigitoCertoDeveSerValido() {
        assertThat(DocumentoBrasileiro.cpfValido("52998224725")).isTrue();
        assertThat(DocumentoBrasileiro.cpfValido("11144477735")).isTrue();
    }

    @Test
    void cpfComDigitoErradoRepetidoOuTamanhoErradoDeveSerInvalido() {
        assertThat(DocumentoBrasileiro.cpfValido("52998224726")).isFalse();
        assertThat(DocumentoBrasileiro.cpfValido("11111111111")).isFalse();
        assertThat(DocumentoBrasileiro.cpfValido("5299822472")).isFalse();
        assertThat(DocumentoBrasileiro.cpfValido(null)).isFalse();
    }

    @Test
    void cnpjComDigitoCertoDeveSerValido() {
        assertThat(DocumentoBrasileiro.cnpjValido("11222333000181")).isTrue();
        assertThat(DocumentoBrasileiro.cnpjValido("19131243000197")).isTrue();
        assertThat(DocumentoBrasileiro.cnpjValido("12345678000195")).isTrue();
    }

    @Test
    void cnpjComDigitoErradoRepetidoOuTamanhoErradoDeveSerInvalido() {
        assertThat(DocumentoBrasileiro.cnpjValido("11222333000182")).isFalse();
        assertThat(DocumentoBrasileiro.cnpjValido("00000000000000")).isFalse();
        assertThat(DocumentoBrasileiro.cnpjValido("1122233300018")).isFalse();
    }

    @Test
    void somenteDigitosDeveTirarAPontuacao() {
        assertThat(DocumentoBrasileiro.somenteDigitos("11.222.333/0001-81")).isEqualTo("11222333000181");
        assertThat(DocumentoBrasileiro.somenteDigitos(null)).isEmpty();
    }
}
