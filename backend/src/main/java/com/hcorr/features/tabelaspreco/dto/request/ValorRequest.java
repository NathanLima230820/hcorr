package com.hcorr.features.tabelaspreco.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public record ValorRequest(

        @NotNull(message = "informe o plano do valor")
        Long planoId,

        @NotNull(message = "informe o valor")
        @DecimalMin(value = "0.00", message = "o valor não pode ser negativo")
        @Digits(integer = 10, fraction = 2, message = "o valor deve ter até 2 casas decimais")
        BigDecimal valor) {
}
