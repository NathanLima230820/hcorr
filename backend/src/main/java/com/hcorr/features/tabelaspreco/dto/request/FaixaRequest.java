package com.hcorr.features.tabelaspreco.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.util.List;

public record FaixaRequest(

        @Min(value = 0, message = "a idade final não pode ser negativa")
        @Max(value = 130, message = "a idade final deve ser até 130")
        Integer idadeFinal,

        @NotNull(message = "informe a idade inicial")
        @Min(value = 0, message = "a idade inicial não pode ser negativa")
        @Max(value = 130, message = "a idade inicial deve ser até 130")
        Integer idadeInicial,

        @NotNull(message = "informe os valores da faixa")
        List<@Valid ValorRequest> valores) {
}
