package com.hcorr.features.usuarios.dto.response;

import com.hcorr.common.entity.Usuario;

public record UsuarioListarResponse(
        Long id,
        boolean ativo,
        String cpf,
        String login,
        String nome,
        String perfilAcessoNome) {

    public static UsuarioListarResponse from(Usuario usuario) {
        return new UsuarioListarResponse(
                usuario.getId(),
                usuario.isAtivo(),
                usuario.getCpf(),
                usuario.getLogin(),
                usuario.getNome(),
                usuario.getPerfilAcesso().getNome());
    }
}
