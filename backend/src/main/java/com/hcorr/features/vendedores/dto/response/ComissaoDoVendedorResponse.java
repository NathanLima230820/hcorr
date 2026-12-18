package com.hcorr.features.vendedores.dto.response;

import com.hcorr.common.entity.VendedorComissao;

public record ComissaoDoVendedorResponse(
        Long operadoraId,
        String operadoraNome,
        Long planoId,
        String planoNome,
        Long tabelaComissaoId,
        String tabelaComissaoNome) {

    public static ComissaoDoVendedorResponse from(VendedorComissao comissao) {
        return new ComissaoDoVendedorResponse(
                comissao.getPlano().getOperadora().getId(),
                comissao.getPlano().getOperadora().getNome(),
                comissao.getPlano().getId(),
                comissao.getPlano().getNome(),
                comissao.getTabelaComissao().getId(),
                comissao.getTabelaComissao().getNome());
    }
}
