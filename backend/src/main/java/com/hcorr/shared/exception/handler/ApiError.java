package com.hcorr.shared.exception.handler;

import java.time.LocalDateTime;
import java.util.List;

public record ApiError(
        LocalDateTime instante,
        int status,
        String erro,
        String mensagem,
        String caminho,
        List<CampoComErro> campos) {

    public record CampoComErro(String campo, String mensagem) {
    }

    public static ApiError de(int status, String erro, String mensagem, String caminho) {
        return new ApiError(LocalDateTime.now(), status, erro, mensagem, caminho, List.of());
    }

    public static ApiError de(int status, String erro, String mensagem, String caminho, List<CampoComErro> campos) {
        return new ApiError(LocalDateTime.now(), status, erro, mensagem, caminho, campos);
    }
}
