package com.hcorr.features.vendedores.dto.response;

import com.hcorr.common.entity.Vendedor;

public record VendedorListarResponse(
        Long id,
        boolean ativo,
        String cpf,
        String login,
        String nome,
        String telefone) {

    public static VendedorListarResponse from(Vendedor vendedor) {
        return new VendedorListarResponse(
                vendedor.getId(),
                vendedor.isAtivo(),
                vendedor.getCpf(),
                vendedor.getUsuario().getLogin(),
                vendedor.getNome(),
                vendedor.getTelefone());
    }
}
