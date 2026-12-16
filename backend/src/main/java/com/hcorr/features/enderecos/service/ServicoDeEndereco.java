package com.hcorr.features.enderecos.service;

import com.hcorr.features.enderecos.dto.response.EnderecoResponse;
import com.hcorr.shared.exception.RecursoNaoEncontradoException;
import com.hcorr.shared.exception.RegraNegocioException;
import com.hcorr.shared.util.DocumentoBrasileiro;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ServicoDeEndereco {

    private static final String CEP_INVALIDO = "O CEP deve ter 8 dígitos!";
    private static final String NAO_ENCONTRADO = "CEP não encontrado!";

    private final ConsultaDeCep consultaDeCep;

    public EnderecoResponse buscarPorCep(String cep) {
        String digitos = DocumentoBrasileiro.somenteDigitos(cep);
        if (digitos.length() != 8) {
            throw new RegraNegocioException(CEP_INVALIDO);
        }
        return consultaDeCep.buscar(digitos)
                .orElseThrow(() -> new RecursoNaoEncontradoException(NAO_ENCONTRADO));
    }
}
