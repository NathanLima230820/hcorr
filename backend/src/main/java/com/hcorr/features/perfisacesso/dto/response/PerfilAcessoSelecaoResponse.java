package com.hcorr.features.perfisacesso.dto.response;

import com.hcorr.common.entity.PerfilAcesso;

public record PerfilAcessoSelecaoResponse(
        Long id,
        String nome) {

    public static PerfilAcessoSelecaoResponse from(PerfilAcesso perfil) {
        return new PerfilAcessoSelecaoResponse(perfil.getId(), perfil.getNome());
    }
}
