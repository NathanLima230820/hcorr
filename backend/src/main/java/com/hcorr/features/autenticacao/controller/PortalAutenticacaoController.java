package com.hcorr.features.autenticacao.controller;

import com.hcorr.features.autenticacao.dto.request.LoginRequest;
import com.hcorr.features.autenticacao.dto.response.PortalLoginResponse;
import com.hcorr.features.autenticacao.service.ServicoDeAutenticacao;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/portal/autenticacao")
@RequiredArgsConstructor
public class PortalAutenticacaoController {

    private final ServicoDeAutenticacao servicoDeAutenticacao;

    @PostMapping("/login")
    public PortalLoginResponse login(@Valid @RequestBody LoginRequest requisicao) {
        return servicoDeAutenticacao.loginDoPortal(requisicao);
    }
}
