package com.hcorr.features.tabelaspreco.dto.response;

import com.hcorr.common.entity.Acomodacao;
import com.hcorr.common.entity.Plano;

public record PlanoDaTabelaResponse(
        Long id,
        Acomodacao acomodacao,
        boolean ativo,
        String codigoAns,
        String nome) {

    public static PlanoDaTabelaResponse from(Plano plano) {
        return new PlanoDaTabelaResponse(
                plano.getId(),
                plano.getAcomodacao(),
                plano.isAtivo(),
                plano.getCodigoAns(),
                plano.getNome());
    }
}
