package com.hcorr.features.parametrosgerais.dto.response;

import com.hcorr.common.entity.ParametroGeral;

public record ParametroGeralEditarResponse(
        boolean senhaPadraoVendedorDefinida) {

    public static ParametroGeralEditarResponse from(ParametroGeral parametro) {
        return new ParametroGeralEditarResponse(parametro.getSenhaPadraoVendedor() != null);
    }
}
