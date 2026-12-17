package com.hcorr.features.bancos.dto.response;

import com.hcorr.common.entity.Banco;

public record BancoResponse(
        Long id,
        boolean ativo,
        String codigo,
        String nome) {

    public static BancoResponse from(Banco banco) {
        return new BancoResponse(banco.getId(), banco.isAtivo(), banco.getCodigo(), banco.getNome());
    }
}
