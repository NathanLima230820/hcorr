package com.hcorr.features.perfisacesso.dto.response;

import com.hcorr.common.entity.Menu;
import com.hcorr.common.entity.PerfilAcesso;
import com.hcorr.common.entity.PerfilAcessoPermissao;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

public record PerfilAcessoEditarResponse(
        Long id,
        boolean ativo,
        String nome,
        List<PermissaoResponse> permissoes) {

    public static PerfilAcessoEditarResponse from(PerfilAcesso perfil) {
        Map<Menu, PerfilAcessoPermissao> porMenu = perfil.getPermissoes().stream()
                .collect(Collectors.toMap(PerfilAcessoPermissao::getMenu, Function.identity()));

        List<PermissaoResponse> permissoes = Arrays.stream(Menu.values())
                .map(menu -> porMenu.containsKey(menu)
                        ? PermissaoResponse.from(porMenu.get(menu))
                        : PermissaoResponse.vazia(menu))
                .toList();

        return new PerfilAcessoEditarResponse(perfil.getId(), perfil.isAtivo(), perfil.getNome(), permissoes);
    }
}
