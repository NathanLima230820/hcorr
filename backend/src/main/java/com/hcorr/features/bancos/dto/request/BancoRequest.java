package com.hcorr.features.bancos.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record BancoRequest(

        boolean ativo,

        @NotBlank(message = "informe o código")
        @Pattern(regexp = "\\d{3}", message = "o código deve ter 3 dígitos")
        String codigo,

        @NotBlank(message = "informe o nome")
        @Size(max = 120, message = "o nome deve ter no máximo 120 caracteres")
        String nome) {
}
