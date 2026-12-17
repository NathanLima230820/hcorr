package com.hcorr.features.vendedores.controller;

import com.hcorr.features.vendedores.dto.request.MeusDadosRequest;
import com.hcorr.features.vendedores.dto.response.MeusDadosResponse;
import com.hcorr.features.vendedores.service.ServicoDeVendedor;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/portal/meus-dados")
@RequiredArgsConstructor
public class PortalMeusDadosController {

    private final ServicoDeVendedor servicoDeVendedor;

    @GetMapping("/editar")
    @PreAuthorize("hasAuthority('PORTAL:VENDEDOR')")
    public MeusDadosResponse editar() {
        return servicoDeVendedor.meusDados();
    }

    @PutMapping
    @PreAuthorize("hasAuthority('PORTAL:VENDEDOR')")
    public MeusDadosResponse atualizar(@Valid @RequestBody MeusDadosRequest requisicao) {
        return servicoDeVendedor.atualizarMeusDados(requisicao);
    }
}
