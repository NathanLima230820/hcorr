package com.hcorr.features.usuarios.dto.response;

import com.hcorr.common.entity.Usuario;

public record UsuarioEditarResponse(
        Long id,
        boolean administrador,
        boolean ativo,
        String cpf,
        String login,
        String nome,
        Long perfilAcessoId,
        String perfilAcessoNome) {

    public static UsuarioEditarResponse from(Usuario usuario) {
        boolean administrador = usuario.getPerfilAcesso().isAdministrador();
        return new UsuarioEditarResponse(
                usuario.getId(),
                administrador,
                usuario.isAtivo(),
                usuario.getCpf(),
                usuario.getLogin(),
                usuario.getNome(),
                administrador ? null : usuario.getPerfilAcesso().getId(),
                administrador ? null : usuario.getPerfilAcesso().getNome());
    }
}
