package com.hcorr.features.vendedores.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

public record VendedorRequest(

        @Size(max = 20, message = "a agência deve ter no máximo 20 caracteres")
        String agencia,

        boolean ativo,

        Long bancoId,

        @Size(max = 200, message = "o vendedor pode ter no máximo 200 vínculos de comissão")
        List<@Valid @NotNull ComissaoRequest> comissoes,

        @Size(max = 20, message = "a conta deve ter no máximo 20 caracteres")
        String conta,

        @NotBlank(message = "informe o CPF")
        String cpf,

        @Email(message = "informe um e-mail válido")
        @Size(max = 120, message = "o e-mail deve ter no máximo 120 caracteres")
        String email,

        @NotBlank(message = "informe o nome")
        @Size(max = 120, message = "o nome deve ter no máximo 120 caracteres")
        String nome,

        @Size(max = 120, message = "o PIX deve ter no máximo 120 caracteres")
        String pix,

        String telefone) {
}
