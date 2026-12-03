package com.hcorr.features.autenticacao.controller;

import com.hcorr.features.autenticacao.dto.request.LoginRequest;
import com.hcorr.features.autenticacao.dto.response.LoginResponse;
import com.hcorr.features.autenticacao.service.ServicoDeAutenticacao;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/autenticacao")
@RequiredArgsConstructor
public class AutenticacaoController {

    private final ServicoDeAutenticacao servicoDeAutenticacao;

    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest requisicao) {
        return servicoDeAutenticacao.login(requisicao);
    }
}
