package com.hcorr.features.tabelaspreco.dto.response;

import com.hcorr.common.entity.TabelaPreco;
import com.hcorr.common.entity.TabelaPrecoFaixa;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.Map;

public record TabelaPrecoEditarResponse(
        Long id,
        boolean ativo,
        List<Faixa> faixas,
        String nome,
        Long operadoraId,
        String operadoraNome,
        List<PlanoDaTabelaResponse> planos,
        LocalDate vigenciaFim,
        LocalDate vigenciaInicio) {

    public record Faixa(
            Integer idadeFinal,
            int idadeInicial,
            List<Valor> valores) {
    }

    public record Valor(
            Long planoId,
            BigDecimal valor) {
    }

    public static TabelaPrecoEditarResponse from(TabelaPreco tabela, List<PlanoDaTabelaResponse> planos) {
        List<Faixa> faixas = tabela.getFaixas().stream()
                .sorted(Comparator.comparingInt(TabelaPrecoFaixa::getOrdem))
                .map(faixa -> new Faixa(faixa.getIdadeFinal(), faixa.getIdadeInicial(), valoresDe(faixa.getValores())))
                .toList();

        return new TabelaPrecoEditarResponse(
                tabela.getId(),
                tabela.isAtivo(),
                faixas,
                tabela.getNome(),
                tabela.getOperadora().getId(),
                tabela.getOperadora().getNome(),
                planos,
                tabela.getVigenciaFim(),
                tabela.getVigenciaInicio());
    }

    private static List<Valor> valoresDe(Map<Long, BigDecimal> valores) {
        return valores.entrySet().stream()
                .sorted(Map.Entry.comparingByKey())
                .map(entrada -> new Valor(entrada.getKey(), entrada.getValue()))
                .toList();
    }
}
