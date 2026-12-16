package com.hcorr.features.clientes.dto.request;

import com.hcorr.common.entity.Sexo;
import com.hcorr.common.entity.TipoDePessoa;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record ClienteRequest(

        boolean ativo,

        @Size(max = 80, message = "o bairro deve ter no máximo 80 caracteres")
        String bairro,

        String celular,

        String cep,

        @Size(max = 80, message = "a cidade deve ter no máximo 80 caracteres")
        String cidade,

        @Size(max = 60, message = "o complemento deve ter no máximo 60 caracteres")
        String complemento,

        LocalDate dataNascimento,

        @NotBlank(message = "informe o CPF ou o CNPJ")
        String documento,

        @Email(message = "informe um e-mail válido")
        @Size(max = 120, message = "o e-mail deve ter no máximo 120 caracteres")
        String email,

        @Size(max = 150, message = "o logradouro deve ter no máximo 150 caracteres")
        String logradouro,

        @NotBlank(message = "informe o nome")
        @Size(max = 150, message = "o nome deve ter no máximo 150 caracteres")
        String nome,

        @Size(max = 120, message = "o nome do contato deve ter no máximo 120 caracteres")
        String nomeContato,

        @Size(max = 150, message = "o nome fantasia deve ter no máximo 150 caracteres")
        String nomeFantasia,

        @Size(max = 10, message = "o número deve ter no máximo 10 caracteres")
        String numero,

        Sexo sexo,

        String telefone,

        @NotNull(message = "selecione pessoa física ou jurídica")
        TipoDePessoa tipo,

        String uf) {
}
