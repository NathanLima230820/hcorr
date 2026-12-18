package com.hcorr.features.tabelascomissao.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.List;

public record TabelaComissaoRequest(

        boolean ativo,

        @NotBlank(message = "informe o nome")
        @Size(max = 120, message = "o nome deve ter no máximo 120 caracteres")
        String nome,

        @NotNull(message = "informe as parcelas")
        @Size(min = 2, max = 30, message = "a tabela deve ter de 2 a 30 linhas, com o vitalício")
        List<@Valid @NotNull ParcelaRequest> parcelas,

        LocalDate vigenciaFim,

        @NotNull(message = "informe o início da vigência")
        LocalDate vigenciaInicio) {
}
