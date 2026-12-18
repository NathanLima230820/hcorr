package com.hcorr.features.planos.dto.response;

import com.hcorr.common.entity.Acomodacao;
import com.hcorr.common.entity.Plano;

public record PlanoSelecaoResponse(
        Long id,
        Acomodacao acomodacao,
        String codigoAns,
        String nome) {

    public static PlanoSelecaoResponse from(Plano plano) {
        return new PlanoSelecaoResponse(plano.getId(), plano.getAcomodacao(), plano.getCodigoAns(), plano.getNome());
    }
}
