package com.hcorr.features.usuarios.dto.response;

import com.hcorr.common.entity.Usuario;

public record UsuarioResponse(
        Long id,
        boolean ativo,
        String cpf,
        String login,
        String nome) {

    public static UsuarioResponse from(Usuario usuario) {
        return new UsuarioResponse(
                usuario.getId(),
                usuario.isAtivo(),
                usuario.getCpf(),
                usuario.getLogin(),
                usuario.getNome());
    }
}
