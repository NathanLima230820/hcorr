package com.hcorr.features.operadoras.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.hibernate.validator.constraints.br.CNPJ;

public record OperadoraRequest(

        boolean ativo,

        @NotBlank(message = "informe o CNPJ")
        @CNPJ(message = "informe um CNPJ válido")
        @Size(min = 14, max = 14, message = "o CNPJ deve ter 14 dígitos, sem pontuação")
        String cnpj,

        @NotBlank(message = "informe o código na ANS")
        @Pattern(regexp = "\\d{1,10}", message = "o código na ANS deve ter de 1 a 10 dígitos")
        String codigoAns,

        @NotBlank(message = "informe o nome")
        @Size(max = 120, message = "o nome deve ter no máximo 120 caracteres")
        String nome) {
}
