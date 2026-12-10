package com.hcorr.features.autenticacao.dto.response;

import java.util.List;

public record LoginResponse(
        String login,
        String nome,
        List<String> permissoes,
        String token) {
}
