package com.hcorr.features.planos.dto.response;

import com.hcorr.common.entity.Acomodacao;
import com.hcorr.common.entity.Plano;

public record PlanoListarResponse(
        Long id,
        Acomodacao acomodacao,
        boolean ativo,
        String codigoAns,
        String nome,
        String operadoraNome) {

    public static PlanoListarResponse from(Plano plano) {
        return new PlanoListarResponse(
                plano.getId(),
                plano.getAcomodacao(),
                plano.isAtivo(),
                plano.getCodigoAns(),
                plano.getNome(),
                plano.getOperadora().getNome());
    }
}
