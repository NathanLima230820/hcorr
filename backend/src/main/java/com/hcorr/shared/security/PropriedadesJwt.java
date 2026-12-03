package com.hcorr.shared.security;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties(prefix = "hcorr.jwt")
public record PropriedadesJwt(

        @NotBlank
        @Size(min = 32, message = "o segredo do JWT precisa ter no mínimo 32 caracteres")
        String segredo,

        @Positive
        long expiracaoMs) {
}
