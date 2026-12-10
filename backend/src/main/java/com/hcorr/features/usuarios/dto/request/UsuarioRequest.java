package com.hcorr.features.usuarios.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.hibernate.validator.constraints.br.CPF;

public record UsuarioRequest(

        boolean ativo,

        @CPF(message = "informe um CPF válido")
        @Size(min = 11, max = 11, message = "o CPF deve ter 11 dígitos, sem pontuação")
        String cpf,

        @NotBlank(message = "informe o login")
        @Size(max = 50, message = "o login deve ter no máximo 50 caracteres")
        String login,

        @NotBlank(message = "informe o nome")
        @Size(max = 120, message = "o nome deve ter no máximo 120 caracteres")
        String nome,

        Long perfilAcessoId,

        @Size(min = 6, max = 60, message = "a senha deve ter de 6 a 60 caracteres")
        String senha) {
}
