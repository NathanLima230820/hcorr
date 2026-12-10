package com.hcorr.features.planos.dto.response;

import com.hcorr.common.entity.Acomodacao;
import com.hcorr.common.entity.Plano;

public record PlanoResponse(
        Long id,
        Acomodacao acomodacao,
        boolean ativo,
        String codigoAns,
        String nome,
        Long operadoraId) {

    public static PlanoResponse from(Plano plano) {
        return new PlanoResponse(
                plano.getId(),
                plano.getAcomodacao(),
                plano.isAtivo(),
                plano.getCodigoAns(),
                plano.getNome(),
                plano.getOperadora().getId());
    }
}
