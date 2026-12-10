package com.hcorr.features.operadoras.dto.response;

import com.hcorr.common.entity.Operadora;

public record OperadoraSelecaoResponse(
        Long id,
        String nome) {

    public static OperadoraSelecaoResponse from(Operadora operadora) {
        return new OperadoraSelecaoResponse(
                operadora.getId(),
                operadora.getNome());
    }
}
