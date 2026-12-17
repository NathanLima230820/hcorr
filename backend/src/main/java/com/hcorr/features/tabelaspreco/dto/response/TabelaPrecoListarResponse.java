package com.hcorr.features.tabelaspreco.dto.response;

import com.hcorr.common.entity.TabelaPreco;
import java.time.LocalDate;

public record TabelaPrecoListarResponse(
        Long id,
        boolean ativo,
        String nome,
        String operadoraNome,
        LocalDate vigenciaFim,
        LocalDate vigenciaInicio) {

    public static TabelaPrecoListarResponse from(TabelaPreco tabela) {
        return new TabelaPrecoListarResponse(
                tabela.getId(),
                tabela.isAtivo(),
                tabela.getNome(),
                tabela.getOperadora().getNome(),
                tabela.getVigenciaFim(),
                tabela.getVigenciaInicio());
    }
}
