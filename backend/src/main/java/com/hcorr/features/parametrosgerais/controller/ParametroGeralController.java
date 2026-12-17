package com.hcorr.features.parametrosgerais.controller;

import com.hcorr.features.parametrosgerais.dto.request.ParametroGeralRequest;
import com.hcorr.features.parametrosgerais.dto.response.ParametroGeralEditarResponse;
import com.hcorr.features.parametrosgerais.dto.response.ParametroGeralResponse;
import com.hcorr.features.parametrosgerais.service.ServicoDeParametroGeral;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/parametros-gerais")
@RequiredArgsConstructor
public class ParametroGeralController {

    private final ServicoDeParametroGeral servicoDeParametroGeral;

    @GetMapping("/editar")
    @PreAuthorize("hasAnyAuthority('PARAMETROS_GERAIS:LEITURA', 'PARAMETROS_GERAIS:ALTERACAO')")
    public ParametroGeralEditarResponse editar() {
        return servicoDeParametroGeral.editar();
    }

    @PutMapping
    @PreAuthorize("hasAuthority('PARAMETROS_GERAIS:ALTERACAO')")
    public ParametroGeralResponse atualizar(@Valid @RequestBody ParametroGeralRequest requisicao) {
        return servicoDeParametroGeral.atualizar(requisicao);
    }
}
