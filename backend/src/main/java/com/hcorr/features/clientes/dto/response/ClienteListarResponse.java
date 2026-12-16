package com.hcorr.features.clientes.dto.response;

import com.hcorr.common.entity.Cliente;
import com.hcorr.common.entity.TipoDePessoa;

public record ClienteListarResponse(
        Long id,
        boolean ativo,
        String cidade,
        String documento,
        String nome,
        TipoDePessoa tipo,
        String uf) {

    public static ClienteListarResponse from(Cliente cliente) {
        return new ClienteListarResponse(
                cliente.getId(),
                cliente.isAtivo(),
                cliente.getCidade(),
                cliente.getDocumento(),
                cliente.getNome(),
                cliente.getTipo(),
                cliente.getUf());
    }
}
