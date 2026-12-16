package com.hcorr.features.enderecos.controller;

import com.hcorr.features.enderecos.dto.response.EnderecoResponse;
import com.hcorr.features.enderecos.service.ServicoDeEndereco;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/enderecos")
@RequiredArgsConstructor
public class EnderecoController {

    private final ServicoDeEndereco servicoDeEndereco;

    @GetMapping("/cep/{cep}")
    @PreAuthorize("isAuthenticated()")
    public EnderecoResponse buscarPorCep(@PathVariable String cep) {
        return servicoDeEndereco.buscarPorCep(cep);
    }
}
