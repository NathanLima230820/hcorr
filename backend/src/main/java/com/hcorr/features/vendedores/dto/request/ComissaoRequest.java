package com.hcorr.features.vendedores.dto.request;

import jakarta.validation.constraints.NotNull;

public record ComissaoRequest(

        @NotNull(message = "selecione o plano")
        Long planoId,

        @NotNull(message = "selecione a tabela de comissão")
        Long tabelaComissaoId) {
}
