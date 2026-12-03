package com.hcorr.shared.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;
import java.util.List;
import javax.crypto.SecretKey;
import org.springframework.stereotype.Service;

@Service
public class ServicoDeToken {

    private static final String CLAIM_PERFIS = "perfis";

    private final SecretKey chave;
    private final long expiracaoMs;

    public ServicoDeToken(PropriedadesJwt propriedades) {
        this.chave = Keys.hmacShaKeyFor(propriedades.segredo().getBytes(StandardCharsets.UTF_8));
        this.expiracaoMs = propriedades.expiracaoMs();
    }

    public String gerar(String usuario, List<String> perfis) {
        Instant agora = Instant.now();
        return Jwts.builder()
                .subject(usuario)
                .claim(CLAIM_PERFIS, perfis)
                .issuedAt(Date.from(agora))
                .expiration(Date.from(agora.plusMillis(expiracaoMs)))
                .signWith(chave)
                .compact();
    }

    public Claims ler(String token) throws JwtException {
        return Jwts.parser()
                .verifyWith(chave)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    public String usuarioDe(Claims claims) {
        return claims.getSubject();
    }

    public List<String> perfisDe(Claims claims) {
        Object perfis = claims.get(CLAIM_PERFIS);
        if (perfis instanceof List<?> lista) {
            return lista.stream().map(String::valueOf).toList();
        }
        return List.of();
    }
}
