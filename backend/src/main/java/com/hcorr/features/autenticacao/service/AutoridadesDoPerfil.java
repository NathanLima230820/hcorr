package com.hcorr.features.autenticacao.service;

import com.hcorr.common.entity.Menu;
import com.hcorr.common.entity.PerfilAcesso;
import com.hcorr.common.entity.PerfilAcessoPermissao;
import com.hcorr.shared.security.PortalDoVendedor;
import java.util.ArrayList;
import java.util.List;

public final class AutoridadesDoPerfil {

    private static final String ACESSO = "ACESSO";
    private static final String ALTERACAO = "ALTERACAO";
    private static final String EXCLUSAO = "EXCLUSAO";
    private static final String INCLUSAO = "INCLUSAO";
    private static final String LEITURA = "LEITURA";

    private AutoridadesDoPerfil() {
    }

    public static List<String> de(PerfilAcesso perfil) {
        List<String> autoridades = new ArrayList<>();
        if (!perfil.isAtivo()) {
            return autoridades;
        }

        if (perfil.isVendedor()) {
            return new ArrayList<>(PortalDoVendedor.autoridades());
        }

        if (perfil.isAdministrador()) {
            for (Menu menu : Menu.values()) {
                for (String operacao : List.of(ACESSO, ALTERACAO, EXCLUSAO, INCLUSAO, LEITURA)) {
                    autoridades.add(autoridade(menu, operacao));
                }
            }
            return autoridades;
        }

        for (PerfilAcessoPermissao permissao : perfil.getPermissoes()) {
            List<String> operacoes = new ArrayList<>();
            if (permissao.isAlteracao()) {
                operacoes.add(ALTERACAO);
            }
            if (permissao.isExclusao()) {
                operacoes.add(EXCLUSAO);
            }
            if (permissao.isInclusao()) {
                operacoes.add(INCLUSAO);
            }
            if (permissao.isLeitura()) {
                operacoes.add(LEITURA);
            }
            if (!operacoes.isEmpty()) {
                autoridades.add(autoridade(permissao.getMenu(), ACESSO));
                operacoes.forEach(operacao -> autoridades.add(autoridade(permissao.getMenu(), operacao)));
            }
        }
        return autoridades;
    }

    private static String autoridade(Menu menu, String operacao) {
        return menu.name() + ":" + operacao;
    }
}
