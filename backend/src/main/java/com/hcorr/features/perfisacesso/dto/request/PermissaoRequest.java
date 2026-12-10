package com.hcorr.features.perfisacesso.dto.request;

import com.hcorr.common.entity.Menu;
import jakarta.validation.constraints.NotNull;

public record PermissaoRequest(

        boolean alteracao,

        boolean exclusao,

        boolean inclusao,

        boolean leitura,

        @NotNull(message = "informe o menu")
        Menu menu) {
}
