package com.hcorr.features.bancos.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

import com.hcorr.common.entity.Banco;
import com.hcorr.common.repository.BancoRepository;
import com.hcorr.common.repository.VendedorRepository;
import com.hcorr.features.bancos.dto.request.BancoRequest;
import com.hcorr.features.bancos.dto.response.BancoResponse;
import com.hcorr.shared.exception.RecursoNaoEncontradoException;
import com.hcorr.shared.exception.RegraNegocioException;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class ServicoDeBancoTest {

    @Mock
    private BancoRepository bancoRepository;

    @InjectMocks
    private ServicoDeBanco servicoDeBanco;

    @Mock
    private VendedorRepository vendedorRepository;

    @Test
    void criarDeveGravarComCodigoENomeSemEspacos() {
        given(bancoRepository.contarPorCodigo("341", null)).willReturn(0L);
        given(bancoRepository.save(any())).willAnswer(invocacao -> invocacao.getArgument(0));

        BancoResponse resposta = servicoDeBanco.criar(new BancoRequest(true, " 341 ", " Itaú "));

        assertThat(resposta.codigo()).isEqualTo("341");
        assertThat(resposta.nome()).isEqualTo("Itaú");
    }

    @Test
    void codigoRepetidoDeveSerErroDeNegocio() {
        given(bancoRepository.contarPorCodigo("341", null)).willReturn(1L);

        assertThatThrownBy(() -> servicoDeBanco.criar(new BancoRequest(true, "341", "Itaú")))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("Já existe banco com este código!");
    }

    @Test
    void bancoEmVendedorNaoDeveSerExcluido() {
        given(bancoRepository.findById(5L)).willReturn(Optional.of(Banco.builder().id(5L).build()));
        given(vendedorRepository.contarPorBanco(5L)).willReturn(2L);

        assertThatThrownBy(() -> servicoDeBanco.excluir(5L))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("Não é possível excluir: o banco está em cadastros de vendedores!");
        verify(bancoRepository, never()).delete(any());
    }

    @Test
    void bancoLivreDeveSerExcluido() {
        Banco banco = Banco.builder().id(5L).build();
        given(bancoRepository.findById(5L)).willReturn(Optional.of(banco));
        given(vendedorRepository.contarPorBanco(5L)).willReturn(0L);

        servicoDeBanco.excluir(5L);

        verify(bancoRepository).delete(banco);
    }

    @Test
    void editarIdInexistenteDeveSer404() {
        given(bancoRepository.findById(5L)).willReturn(Optional.empty());

        assertThatThrownBy(() -> servicoDeBanco.editar(5L))
                .isInstanceOf(RecursoNaoEncontradoException.class)
                .hasMessage("Banco não encontrado!");
    }
}
