package com.hcorr.features.tabelaspreco.dto.response;

import com.hcorr.common.entity.TabelaPreco;

public record TabelaPrecoResponse(
        Long id,
        boolean ativo,
        String nome,
        Long operadoraId) {

    public static TabelaPrecoResponse from(TabelaPreco tabela) {
        return new TabelaPrecoResponse(
                tabela.getId(),
                tabela.isAtivo(),
                tabela.getNome(),
                tabela.getOperadora().getId());
    }
}
