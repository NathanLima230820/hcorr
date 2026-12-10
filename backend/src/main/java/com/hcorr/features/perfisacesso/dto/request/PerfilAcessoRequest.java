package com.hcorr.features.perfisacesso.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

public record PerfilAcessoRequest(

        boolean ativo,

        @NotBlank(message = "informe o nome")
        @Size(max = 60, message = "o nome deve ter no máximo 60 caracteres")
        String nome,

        @NotNull(message = "informe as permissões")
        List<@Valid PermissaoRequest> permissoes) {
}
