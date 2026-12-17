package com.hcorr.features.autenticacao.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record TrocaDeSenhaRequest(

        @NotBlank(message = "informe a nova senha")
        @Size(min = 6, max = 60, message = "a nova senha deve ter de 6 a 60 caracteres")
        String novaSenha,

        @NotBlank(message = "informe a senha atual")
        String senhaAtual) {
}
