package com.hcorr.shared.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
public class FiltroDeVersao extends OncePerRequestFilter {

    public static final String CABECALHO = "X-Versao-Api";

    private final String versao;

    public FiltroDeVersao(@Value("${hcorr.versao:indefinida}") String versao) {
        this.versao = versao;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest requisicao, HttpServletResponse resposta, FilterChain cadeia)
            throws ServletException, IOException {
        resposta.setHeader(CABECALHO, versao);
        cadeia.doFilter(requisicao, resposta);
    }
}
