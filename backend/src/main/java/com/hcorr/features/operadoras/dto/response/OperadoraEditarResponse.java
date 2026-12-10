package com.hcorr.features.operadoras.dto.response;

import com.hcorr.common.entity.Operadora;

public record OperadoraEditarResponse(
        Long id,
        boolean ativo,
        String cnpj,
        String codigoAns,
        String nome) {

    public static OperadoraEditarResponse from(Operadora operadora) {
        return new OperadoraEditarResponse(
                operadora.getId(),
                operadora.isAtivo(),
                operadora.getCnpj(),
                operadora.getCodigoAns(),
                operadora.getNome());
    }
}
