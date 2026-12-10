package com.hcorr.features.perfisacesso.dto.response;

import com.hcorr.common.entity.PerfilAcesso;

public record PerfilAcessoListarResponse(
        Long id,
        boolean ativo,
        String nome) {

    public static PerfilAcessoListarResponse from(PerfilAcesso perfil) {
        return new PerfilAcessoListarResponse(perfil.getId(), perfil.isAtivo(), perfil.getNome());
    }
}
