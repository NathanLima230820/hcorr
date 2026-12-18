package com.hcorr.features.tabelascomissao.dto.response;

import com.hcorr.common.entity.TabelaComissao;

public record TabelaComissaoSelecaoResponse(
        Long id,
        String nome) {

    public static TabelaComissaoSelecaoResponse from(TabelaComissao tabela) {
        return new TabelaComissaoSelecaoResponse(tabela.getId(), tabela.getNome());
    }
}
