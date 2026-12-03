package com.hcorr.features.autenticacao.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record LoginRequest(

        @NotBlank(message = "informe o usuário")
        @Size(max = 50, message = "o usuário deve ter no máximo 50 caracteres")
        String login,

        @NotBlank(message = "informe a senha")
        String senha) {
}
