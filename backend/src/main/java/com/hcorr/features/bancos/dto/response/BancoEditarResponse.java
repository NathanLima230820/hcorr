package com.hcorr.features.bancos.dto.response;

import com.hcorr.common.entity.Banco;

public record BancoEditarResponse(
        Long id,
        boolean ativo,
        String codigo,
        String nome) {

    public static BancoEditarResponse from(Banco banco) {
        return new BancoEditarResponse(banco.getId(), banco.isAtivo(), banco.getCodigo(), banco.getNome());
    }
}
