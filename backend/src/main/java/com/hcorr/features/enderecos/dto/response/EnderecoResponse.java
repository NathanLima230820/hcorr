package com.hcorr.features.enderecos.dto.response;

public record EnderecoResponse(
        String bairro,
        String cep,
        String cidade,
        String complemento,
        String logradouro,
        String uf) {
}
