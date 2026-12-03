package com.hcorr.features.status.service;

import com.hcorr.features.status.dto.response.StatusResponse;
import java.time.LocalDateTime;
import lombok.RequiredArgsConstructor;
import org.springframework.core.env.Environment;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ServicoDeStatus {

    private static final String PERFIL_INDEFINIDO = "indefinido";
    private static final String VERSAO_INDEFINIDA = "indefinida";

    private final Environment ambiente;

    public StatusResponse consultar() {
        return new StatusResponse(
                ambiente.getProperty("spring.application.name", "hcorr"),
                LocalDateTime.now(),
                perfilAtivo(),
                ambiente.getProperty("hcorr.versao", VERSAO_INDEFINIDA));
    }

    private String perfilAtivo() {
        String[] perfis = ambiente.getActiveProfiles();
        return perfis.length == 0 ? PERFIL_INDEFINIDO : String.join(",", perfis);
    }
}
