package com.hcorr.features.tabelascomissao.dto.request;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public record ParcelaRequest(

        @NotNull(message = "informe o percentual da corretora")
        @DecimalMin(value = "0.00", message = "o percentual da corretora não pode ser negativo")
        @DecimalMax(value = "1000.00", message = "o percentual da corretora deve ser até 1000%")
        @Digits(integer = 4, fraction = 2, message = "o percentual da corretora aceita 2 casas decimais")
        BigDecimal percentualCorretora,

        @NotNull(message = "informe o percentual do vendedor")
        @DecimalMin(value = "0.00", message = "o percentual do vendedor não pode ser negativo")
        @DecimalMax(value = "100.00", message = "o percentual do vendedor deve ser até 100%")
        @Digits(integer = 3, fraction = 2, message = "o percentual do vendedor aceita 2 casas decimais")
        BigDecimal percentualVendedor) {
}
