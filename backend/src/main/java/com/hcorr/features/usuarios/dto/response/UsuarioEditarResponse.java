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
        String perfilAcessoNome,
        boolean vendedor) {

    public static UsuarioEditarResponse from(Usuario usuario) {
        boolean administrador = usuario.getPerfilAcesso().isAdministrador();
        boolean vendedor = usuario.getPerfilAcesso().isVendedor();
        boolean perfilFixo = administrador || vendedor;
        return new UsuarioEditarResponse(
                usuario.getId(),
                administrador,
                usuario.isAtivo(),
                usuario.getCpf(),
                usuario.getLogin(),
                usuario.getNome(),
                perfilFixo ? null : usuario.getPerfilAcesso().getId(),
                perfilFixo ? null : usuario.getPerfilAcesso().getNome(),
                vendedor);
    }
}
