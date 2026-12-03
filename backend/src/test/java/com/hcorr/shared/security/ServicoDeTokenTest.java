package com.hcorr.shared.security;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import java.util.List;
import org.junit.jupiter.api.Test;

class ServicoDeTokenTest {

    private final ServicoDeToken servicoDeToken =
            new ServicoDeToken(new PropriedadesJwt("segredo-de-teste-com-mais-de-trinta-e-dois-caracteres", 60_000));

    @Test
    void deveGerarTokenELerUsuarioEPerfis() {
        String token = servicoDeToken.gerar("nathan", List.of("ADMINISTRADOR", "CORRETOR"));

        Claims claims = servicoDeToken.ler(token);

        assertThat(servicoDeToken.usuarioDe(claims)).isEqualTo("nathan");
        assertThat(servicoDeToken.perfisDe(claims)).containsExactly("ADMINISTRADOR", "CORRETOR");
    }

    @Test
    void deveRecusarTokenAdulterado() {
        String token = servicoDeToken.gerar("nathan", List.of("CORRETOR"));
        String adulterado = token.substring(0, token.length() - 4) + "aaaa";

        assertThatThrownBy(() -> servicoDeToken.ler(adulterado)).isInstanceOf(JwtException.class);
    }

    @Test
    void deveRecusarTokenAssinadoComOutroSegredo() {
        ServicoDeToken outro =
                new ServicoDeToken(new PropriedadesJwt("outro-segredo-de-teste-com-mais-de-trinta-e-dois", 60_000));
        String token = outro.gerar("invasor", List.of("ADMINISTRADOR"));

        assertThatThrownBy(() -> servicoDeToken.ler(token)).isInstanceOf(JwtException.class);
    }
}
