package com.hcorr.features.parametrosgerais.dto.response;

import com.hcorr.common.entity.ParametroGeral;

public record ParametroGeralResponse(
        Long id,
        boolean senhaPadraoVendedorDefinida) {

    public static ParametroGeralResponse from(ParametroGeral parametro) {
        return new ParametroGeralResponse(parametro.getId(), parametro.getSenhaPadraoVendedor() != null);
    }
}
