package com.hcorr.features.parametrosgerais.service;

import com.hcorr.common.entity.ParametroGeral;
import com.hcorr.common.repository.ParametroGeralRepository;
import com.hcorr.features.parametrosgerais.dto.request.ParametroGeralRequest;
import com.hcorr.features.parametrosgerais.dto.response.ParametroGeralEditarResponse;
import com.hcorr.features.parametrosgerais.dto.response.ParametroGeralResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ServicoDeParametroGeral {

    private final PasswordEncoder codificadorDeSenha;
    private final ParametroGeralRepository parametroGeralRepository;

    @Transactional(readOnly = true)
    public ParametroGeralEditarResponse editar() {
        return parametroGeralRepository.buscar()
                .map(ParametroGeralEditarResponse::from)
                .orElseGet(() -> new ParametroGeralEditarResponse(false));
    }

    @Transactional
    public ParametroGeralResponse atualizar(ParametroGeralRequest requisicao) {
        ParametroGeral parametro = parametroGeralRepository.buscar()
                .orElseGet(() -> ParametroGeral.builder().build());

        if (requisicao.senhaPadraoVendedor() != null && !requisicao.senhaPadraoVendedor().isBlank()) {
            parametro.setSenhaPadraoVendedor(codificadorDeSenha.encode(requisicao.senhaPadraoVendedor()));
        }

        return ParametroGeralResponse.from(parametroGeralRepository.save(parametro));
    }
}
