package com.hcorr.features.tabelaspreco.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.List;

public record TabelaPrecoRequest(

        boolean ativo,

        @NotEmpty(message = "informe ao menos uma faixa etária")
        @Size(max = 30, message = "a tabela pode ter no máximo 30 faixas")
        List<@Valid FaixaRequest> faixas,

        @NotBlank(message = "informe o nome")
        @Size(max = 120, message = "o nome deve ter no máximo 120 caracteres")
        String nome,

        @NotNull(message = "selecione a operadora")
        Long operadoraId,

        @NotEmpty(message = "selecione ao menos um plano")
        List<Long> planoIds,

        LocalDate vigenciaFim,

        @NotNull(message = "informe o início da vigência")
        LocalDate vigenciaInicio) {
}
