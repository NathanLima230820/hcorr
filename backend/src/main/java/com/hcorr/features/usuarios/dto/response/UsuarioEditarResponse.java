package com.hcorr.features.usuarios.dto.response;

import com.hcorr.common.entity.Usuario;

public record UsuarioEditarResponse(
        Long id,
        boolean ativo,
        String cpf,
        String login,
        String nome) {

    public static UsuarioEditarResponse from(Usuario usuario) {
        return new UsuarioEditarResponse(
                usuario.getId(),
                usuario.isAtivo(),
                usuario.getCpf(),
                usuario.getLogin(),
                usuario.getNome());
    }
}
