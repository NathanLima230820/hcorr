package com.hcorr.features.planos.dto.response;

import com.hcorr.common.entity.Acomodacao;
import com.hcorr.common.entity.Plano;

public record PlanoEditarResponse(
        Long id,
        Acomodacao acomodacao,
        boolean ativo,
        String codigoAns,
        String nome,
        Long operadoraId,
        String operadoraNome) {

    public static PlanoEditarResponse from(Plano plano) {
        return new PlanoEditarResponse(
                plano.getId(),
                plano.getAcomodacao(),
                plano.isAtivo(),
                plano.getCodigoAns(),
                plano.getNome(),
                plano.getOperadora().getId(),
                plano.getOperadora().getNome());
    }
}
