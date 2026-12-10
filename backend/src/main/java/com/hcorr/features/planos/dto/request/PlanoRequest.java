package com.hcorr.features.planos.dto.request;

import com.hcorr.common.entity.Acomodacao;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record PlanoRequest(

        @NotNull(message = "selecione a acomodação")
        Acomodacao acomodacao,

        boolean ativo,

        @NotBlank(message = "informe o código na ANS")
        @Pattern(regexp = "\\d{1,10}", message = "o código na ANS deve ter de 1 a 10 dígitos")
        String codigoAns,

        @NotBlank(message = "informe o nome")
        @Size(max = 120, message = "o nome deve ter no máximo 120 caracteres")
        String nome,

        @NotNull(message = "selecione a operadora")
        Long operadoraId) {
}
