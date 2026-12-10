package com.hcorr.features.perfisacesso.dto.response;

import com.hcorr.common.entity.Menu;
import com.hcorr.common.entity.PerfilAcessoPermissao;

public record PermissaoResponse(
        boolean alteracao,
        boolean exclusao,
        boolean inclusao,
        boolean leitura,
        Menu menu) {

    public static PermissaoResponse from(PerfilAcessoPermissao permissao) {
        return new PermissaoResponse(
                permissao.isAlteracao(),
                permissao.isExclusao(),
                permissao.isInclusao(),
                permissao.isLeitura(),
                permissao.getMenu());
    }

    public static PermissaoResponse vazia(Menu menu) {
        return new PermissaoResponse(false, false, false, false, menu);
    }
}
