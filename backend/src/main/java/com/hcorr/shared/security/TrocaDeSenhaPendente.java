package com.hcorr.shared.security;

import java.util.List;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

public final class TrocaDeSenhaPendente {

    public static final String AUTORIDADE = "SENHA:TROCA_PENDENTE";
    public static final String MENSAGEM = "Troque a senha para continuar!";
    public static final String SEM_PERMISSAO = "Você não tem permissão para esta operação!";

    private TrocaDeSenhaPendente() {
    }

    public static List<String> autoridades() {
        return List.of(AUTORIDADE);
    }

    public static String mensagemDeAcessoNegado() {
        return naSessao() ? MENSAGEM : SEM_PERMISSAO;
    }

    public static boolean naSessao() {
        Authentication autenticacao = SecurityContextHolder.getContext().getAuthentication();
        return autenticacao != null && autenticacao.getAuthorities().stream()
                .anyMatch(autoridade -> AUTORIDADE.equals(autoridade.getAuthority()));
    }
}
