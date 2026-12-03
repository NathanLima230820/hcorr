package com.hcorr.features.status.controller;

import com.hcorr.features.status.dto.response.StatusResponse;
import com.hcorr.features.status.service.ServicoDeStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/status")
@RequiredArgsConstructor
public class StatusController {

    private final ServicoDeStatus servicoDeStatus;

    @GetMapping
    public StatusResponse consultar() {
        return servicoDeStatus.consultar();
    }
}
