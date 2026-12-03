package com.hcorr.shared.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
@RequiredArgsConstructor
public class FiltroJwt extends OncePerRequestFilter {

    private static final String PREFIXO_BEARER = "Bearer ";

    private final ServicoDeToken servicoDeToken;

    @Override
    protected void doFilterInternal(HttpServletRequest requisicao, HttpServletResponse resposta, FilterChain cadeia)
            throws ServletException, IOException {
        String token = tokenDa(requisicao);
        if (token != null && SecurityContextHolder.getContext().getAuthentication() == null) {
            autenticar(token, requisicao);
        }
        cadeia.doFilter(requisicao, resposta);
    }

    private void autenticar(String token, HttpServletRequest requisicao) {
        try {
            Claims claims = servicoDeToken.ler(token);
            List<SimpleGrantedAuthority> permissoes = servicoDeToken.perfisDe(claims).stream()
                    .map(perfil -> new SimpleGrantedAuthority("ROLE_" + perfil))
                    .toList();
            UsernamePasswordAuthenticationToken autenticacao =
                    new UsernamePasswordAuthenticationToken(servicoDeToken.usuarioDe(claims), null, permissoes);
            autenticacao.setDetails(new WebAuthenticationDetailsSource().buildDetails(requisicao));
            SecurityContextHolder.getContext().setAuthentication(autenticacao);
        } catch (JwtException excecao) {
            SecurityContextHolder.clearContext();
        }
    }

    private String tokenDa(HttpServletRequest requisicao) {
        String cabecalho = requisicao.getHeader(HttpHeaders.AUTHORIZATION);
        if (cabecalho != null && cabecalho.startsWith(PREFIXO_BEARER)) {
            return cabecalho.substring(PREFIXO_BEARER.length());
        }
        return null;
    }
}
