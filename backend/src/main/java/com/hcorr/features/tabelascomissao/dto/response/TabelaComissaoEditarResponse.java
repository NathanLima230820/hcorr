package com.hcorr.features.tabelascomissao.dto.response;

import com.hcorr.common.entity.TabelaComissao;
import com.hcorr.common.entity.TabelaComissaoParcela;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;

public record TabelaComissaoEditarResponse(
        Long id,
        boolean ativo,
        String nome,
        List<Parcela> parcelas,
        LocalDate vigenciaFim,
        LocalDate vigenciaInicio) {

    public record Parcela(
            Integer numero,
            BigDecimal percentualCorretora,
            BigDecimal percentualVendedor,
            boolean vitalicio) {
    }

    public static TabelaComissaoEditarResponse from(TabelaComissao tabela) {
        List<Parcela> parcelas = tabela.getParcelas().stream()
                .sorted(Comparator.comparingInt(TabelaComissaoParcela::getOrdem))
                .map(parcela -> new Parcela(
                        parcela.isVitalicio() ? null : parcela.getOrdem(),
                        parcela.getPercentualCorretora(),
                        parcela.getPercentualVendedor(),
                        parcela.isVitalicio()))
                .toList();

        return new TabelaComissaoEditarResponse(
                tabela.getId(),
                tabela.isAtivo(),
                tabela.getNome(),
                parcelas,
                tabela.getVigenciaFim(),
                tabela.getVigenciaInicio());
    }
}
