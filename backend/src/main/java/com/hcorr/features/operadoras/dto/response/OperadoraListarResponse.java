package com.hcorr.features.operadoras.dto.response;

import com.hcorr.common.entity.Operadora;

public record OperadoraListarResponse(
        Long id,
        boolean ativo,
        String cnpj,
        String codigoAns,
        String nome) {

    public static OperadoraListarResponse from(Operadora operadora) {
        return new OperadoraListarResponse(
                operadora.getId(),
                operadora.isAtivo(),
                operadora.getCnpj(),
                operadora.getCodigoAns(),
                operadora.getNome());
    }
}
