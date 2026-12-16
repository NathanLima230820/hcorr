package com.hcorr.features.enderecos.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

import com.hcorr.features.enderecos.dto.response.EnderecoResponse;
import com.hcorr.shared.exception.RecursoNaoEncontradoException;
import com.hcorr.shared.exception.RegraNegocioException;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class ServicoDeEnderecoTest {

    @Mock
    private ConsultaDeCep consultaDeCep;

    @InjectMocks
    private ServicoDeEndereco servicoDeEndereco;

    @Test
    void cepComPontuacaoDeveSerConsultadoSoComDigitos() {
        EnderecoResponse endereco = new EnderecoResponse("Bela Vista", "01310100", "São Paulo", null,
                "Avenida Paulista", "SP");
        given(consultaDeCep.buscar("01310100")).willReturn(Optional.of(endereco));

        assertThat(servicoDeEndereco.buscarPorCep("01310-100")).isEqualTo(endereco);
    }

    @Test
    void cepComTamanhoErradoDeveSerErroDeNegocioSemConsultar() {
        assertThatThrownBy(() -> servicoDeEndereco.buscarPorCep("0131"))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("O CEP deve ter 8 dígitos!");

        verify(consultaDeCep, never()).buscar(any());
    }

    @Test
    void cepNaoEncontradoDeveSerRecursoNaoEncontrado() {
        given(consultaDeCep.buscar("99999999")).willReturn(Optional.empty());

        assertThatThrownBy(() -> servicoDeEndereco.buscarPorCep("99999999"))
                .isInstanceOf(RecursoNaoEncontradoException.class)
                .hasMessage("CEP não encontrado!");
    }
}
