package com.hcorr.features.vendedores.dto.response;

import com.hcorr.common.entity.Vendedor;

public record VendedorEditarResponse(
        Long id,
        String agencia,
        boolean ativo,
        Long bancoId,
        String bancoNome,
        String conta,
        String cpf,
        String email,
        String login,
        String nome,
        String pix,
        String telefone) {

    public static VendedorEditarResponse from(Vendedor vendedor) {
        return new VendedorEditarResponse(
                vendedor.getId(),
                vendedor.getAgencia(),
                vendedor.isAtivo(),
                vendedor.getBanco() == null ? null : vendedor.getBanco().getId(),
                vendedor.getBanco() == null
                        ? null
                        : vendedor.getBanco().getCodigo() + " - " + vendedor.getBanco().getNome(),
                vendedor.getConta(),
                vendedor.getCpf(),
                vendedor.getEmail(),
                vendedor.getUsuario().getLogin(),
                vendedor.getNome(),
                vendedor.getPix(),
                vendedor.getTelefone());
    }
}
