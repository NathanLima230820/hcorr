package com.hcorr.features.vendedores.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.BDDMockito.given;

import com.hcorr.common.repository.UsuarioRepository;
import com.hcorr.shared.exception.RegraNegocioException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class GeradorDeLoginTest {

    @InjectMocks
    private GeradorDeLogin geradorDeLogin;

    @Mock
    private UsuarioRepository usuarioRepository;

    @Test
    void deveUsarAPrimeiraLetraDoNomeEOUltimoSobrenome() {
        given(usuarioRepository.contarPorLoginSemCaixa(anyString())).willReturn(0L);

        assertThat(geradorDeLogin.gerar("Nathan Lima")).isEqualTo("nlima");
    }

    @Test
    void loginExistenteDeveGanharONumeroSeguinte() {
        given(usuarioRepository.contarPorLoginSemCaixa("nlima")).willReturn(1L);
        given(usuarioRepository.contarPorLoginSemCaixa("nlima1")).willReturn(1L);
        given(usuarioRepository.contarPorLoginSemCaixa("nlima2")).willReturn(0L);

        assertThat(geradorDeLogin.gerar("Nathália Lima")).isEqualTo("nlima2");
    }

    @Test
    void acentoMaiusculaEPreposicaoNaoDevemAtrapalhar() {
        assertThat(GeradorDeLogin.baseDe("  JOÃO  da Conceição ")).isEqualTo("jconceicao");
        assertThat(GeradorDeLogin.baseDe("Maria D'Ávila")).isEqualTo("mavila");
    }

    @Test
    void nomeDeUmaPalavraDeveVirarOProprioNome() {
        assertThat(GeradorDeLogin.baseDe("Nathan")).isEqualTo("nathan");
    }

    @Test
    void nomeSemLetrasDeveSerCriticado() {
        assertThatThrownBy(() -> GeradorDeLogin.baseDe("123 456"))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("Informe um nome com letras para gerar o login!");
    }
}
