package com.hcorr.features.tabelascomissao.dto.response;

import com.hcorr.common.entity.TabelaComissao;

public record TabelaComissaoResponse(
        Long id,
        boolean ativo,
        String nome) {

    public static TabelaComissaoResponse from(TabelaComissao tabela) {
        return new TabelaComissaoResponse(tabela.getId(), tabela.isAtivo(), tabela.getNome());
    }
}
