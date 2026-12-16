package com.hcorr.features.enderecos.service;

import com.hcorr.features.enderecos.dto.response.EnderecoResponse;
import java.util.Optional;

public interface ConsultaDeCep {

    Optional<EnderecoResponse> buscar(String cep);
}
