package com.hcorr.features.perfisacesso.dto.response;

import com.hcorr.common.entity.PerfilAcesso;

public record PerfilAcessoResponse(
        Long id,
        boolean ativo,
        String nome) {

    public static PerfilAcessoResponse from(PerfilAcesso perfil) {
        return new PerfilAcessoResponse(perfil.getId(), perfil.isAtivo(), perfil.getNome());
    }
}
