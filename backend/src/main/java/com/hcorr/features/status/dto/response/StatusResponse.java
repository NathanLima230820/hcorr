package com.hcorr.features.status.dto.response;

import java.time.LocalDateTime;

public record StatusResponse(
        String aplicacao,
        LocalDateTime instante,
        String perfil,
        String versao) {
}
