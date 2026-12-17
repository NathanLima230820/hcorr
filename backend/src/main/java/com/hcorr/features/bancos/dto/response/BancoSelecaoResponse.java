package com.hcorr.features.bancos.dto.response;

import com.hcorr.common.entity.Banco;

public record BancoSelecaoResponse(
        Long id,
        String codigo,
        String nome) {

    public static BancoSelecaoResponse from(Banco banco) {
        return new BancoSelecaoResponse(banco.getId(), banco.getCodigo(), banco.getNome());
    }
}
