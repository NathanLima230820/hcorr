package com.hcorr.features.clientes.dto.response;

import com.hcorr.common.entity.Cliente;
import com.hcorr.common.entity.TipoDePessoa;

public record ClienteResponse(
        Long id,
        boolean ativo,
        String documento,
        String nome,
        TipoDePessoa tipo) {

    public static ClienteResponse from(Cliente cliente) {
        return new ClienteResponse(
                cliente.getId(),
                cliente.isAtivo(),
                cliente.getDocumento(),
                cliente.getNome(),
                cliente.getTipo());
    }
}
