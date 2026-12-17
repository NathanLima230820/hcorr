package com.hcorr.features.vendedores.dto.response;

import com.hcorr.common.entity.Vendedor;

public record MeusDadosResponse(
        String agencia,
        Long bancoId,
        String bancoNome,
        String conta,
        String cpf,
        String email,
        String login,
        String nome,
        String pix,
        String telefone) {

    public static MeusDadosResponse from(Vendedor vendedor) {
        return new MeusDadosResponse(
                vendedor.getAgencia(),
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
