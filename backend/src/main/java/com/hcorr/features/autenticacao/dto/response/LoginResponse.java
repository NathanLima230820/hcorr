package com.hcorr.features.autenticacao.dto.response;

public record LoginResponse(
        String login,
        String nome,
        String token) {
}
