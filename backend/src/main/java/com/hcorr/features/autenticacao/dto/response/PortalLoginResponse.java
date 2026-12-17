package com.hcorr.features.autenticacao.dto.response;

public record PortalLoginResponse(
        String login,
        String nome,
        String token,
        boolean trocarSenha) {
}
