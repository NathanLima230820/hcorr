package com.hcorr.features.operadoras.dto.response;

import com.hcorr.common.entity.Operadora;

public record OperadoraResponse(
        Long id,
        boolean ativo,
        String cnpj,
        String codigoAns,
        String nome) {

    public static OperadoraResponse from(Operadora operadora) {
        return new OperadoraResponse(
                operadora.getId(),
                operadora.isAtivo(),
                operadora.getCnpj(),
                operadora.getCodigoAns(),
                operadora.getNome());
    }
}
