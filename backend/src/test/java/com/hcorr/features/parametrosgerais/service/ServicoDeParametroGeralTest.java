package com.hcorr.features.parametrosgerais.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

import com.hcorr.common.entity.ParametroGeral;
import com.hcorr.common.repository.ParametroGeralRepository;
import com.hcorr.features.parametrosgerais.dto.request.ParametroGeralRequest;
import com.hcorr.features.parametrosgerais.dto.response.ParametroGeralResponse;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

@ExtendWith(MockitoExtension.class)
class ServicoDeParametroGeralTest {

    @Mock
    private PasswordEncoder codificadorDeSenha;

    @Mock
    private ParametroGeralRepository parametroGeralRepository;

    @InjectMocks
    private ServicoDeParametroGeral servicoDeParametroGeral;

    @Test
    void editarDeveDizerSeASenhaPadraoExisteSemDevolverASenha() {
        given(parametroGeralRepository.buscar())
                .willReturn(Optional.of(ParametroGeral.builder().id(1L).senhaPadraoVendedor("hash").build()));

        assertThat(servicoDeParametroGeral.editar().senhaPadraoVendedorDefinida()).isTrue();
    }

    @Test
    void editarSemSenhaPadraoDeveDizerQueNaoFoiDefinida() {
        given(parametroGeralRepository.buscar())
                .willReturn(Optional.of(ParametroGeral.builder().id(1L).build()));

        assertThat(servicoDeParametroGeral.editar().senhaPadraoVendedorDefinida()).isFalse();
    }

    @Test
    void atualizarDeveGuardarSoOHashDaSenhaPadrao() {
        ParametroGeral parametro = ParametroGeral.builder().id(1L).build();
        given(parametroGeralRepository.buscar()).willReturn(Optional.of(parametro));
        given(codificadorDeSenha.encode("padrao123")).willReturn("hash-novo");
        given(parametroGeralRepository.save(any())).willAnswer(invocacao -> invocacao.getArgument(0));

        ParametroGeralResponse resposta = servicoDeParametroGeral.atualizar(new ParametroGeralRequest("padrao123"));

        assertThat(parametro.getSenhaPadraoVendedor()).isEqualTo("hash-novo");
        assertThat(resposta.senhaPadraoVendedorDefinida()).isTrue();
    }

    @Test
    void atualizarSemSenhaDeveManterASenhaPadraoAtual() {
        ParametroGeral parametro = ParametroGeral.builder().id(1L).senhaPadraoVendedor("hash-antigo").build();
        given(parametroGeralRepository.buscar()).willReturn(Optional.of(parametro));
        given(parametroGeralRepository.save(any())).willAnswer(invocacao -> invocacao.getArgument(0));

        servicoDeParametroGeral.atualizar(new ParametroGeralRequest(null));

        assertThat(parametro.getSenhaPadraoVendedor()).isEqualTo("hash-antigo");
        verify(codificadorDeSenha, never()).encode(any());
    }
}
