package com.hcorr.features.vendedores.dto.response;

import com.hcorr.common.entity.Vendedor;

public record VendedorResponse(
        Long id,
        boolean ativo,
        String login,
        String nome) {

    public static VendedorResponse from(Vendedor vendedor) {
        return new VendedorResponse(
                vendedor.getId(),
                vendedor.isAtivo(),
                vendedor.getUsuario().getLogin(),
                vendedor.getNome());
    }
}
