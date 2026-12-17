package com.hcorr.features.parametrosgerais.dto.request;

import jakarta.validation.constraints.Size;

public record ParametroGeralRequest(

        @Size(min = 6, max = 60, message = "a senha padrão do vendedor deve ter de 6 a 60 caracteres")
        String senhaPadraoVendedor) {
}
