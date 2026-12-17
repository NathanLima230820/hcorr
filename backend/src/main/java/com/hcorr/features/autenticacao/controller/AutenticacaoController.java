package com.hcorr.features.autenticacao.controller;

import com.hcorr.features.autenticacao.dto.request.LoginRequest;
import com.hcorr.features.autenticacao.dto.request.TrocaDeSenhaRequest;
import com.hcorr.features.autenticacao.dto.response.LoginResponse;
import com.hcorr.features.autenticacao.service.ServicoDeAutenticacao;
import com.hcorr.features.autenticacao.service.ServicoDeTrocaDeSenha;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/autenticacao")
@RequiredArgsConstructor
public class AutenticacaoController {

    private final ServicoDeAutenticacao servicoDeAutenticacao;
    private final ServicoDeTrocaDeSenha servicoDeTrocaDeSenha;

    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest requisicao) {
        return servicoDeAutenticacao.login(requisicao);
    }

    @PostMapping("/trocar-senha")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("isAuthenticated()")
    public void trocarSenha(@Valid @RequestBody TrocaDeSenhaRequest requisicao) {
        servicoDeTrocaDeSenha.trocar(requisicao);
    }
}
