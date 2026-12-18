package com.hcorr.features.tabelascomissao.dto.response;

import com.hcorr.common.entity.TabelaComissao;
import java.time.LocalDate;

public record TabelaComissaoListarResponse(
        Long id,
        boolean ativo,
        String nome,
        LocalDate vigenciaFim,
        LocalDate vigenciaInicio) {

    public static TabelaComissaoListarResponse from(TabelaComissao tabela) {
        return new TabelaComissaoListarResponse(
                tabela.getId(),
                tabela.isAtivo(),
                tabela.getNome(),
                tabela.getVigenciaFim(),
                tabela.getVigenciaInicio());
    }
}
