package com.hcorr.features.bancos.dto.response;

import com.hcorr.common.entity.Banco;

public record BancoListarResponse(
        Long id,
        boolean ativo,
        String codigo,
        String nome) {

    public static BancoListarResponse from(Banco banco) {
        return new BancoListarResponse(banco.getId(), banco.isAtivo(), banco.getCodigo(), banco.getNome());
    }
}
