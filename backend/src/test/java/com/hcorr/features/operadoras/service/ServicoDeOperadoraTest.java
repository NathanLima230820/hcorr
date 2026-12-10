package com.hcorr.features.operadoras.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

import com.hcorr.common.entity.Operadora;
import com.hcorr.common.repository.OperadoraRepository;
import com.hcorr.common.repository.PlanoRepository;
import com.hcorr.features.operadoras.dto.request.OperadoraRequest;
import com.hcorr.features.operadoras.dto.response.OperadoraSelecaoResponse;
import com.hcorr.shared.exception.RecursoNaoEncontradoException;
import com.hcorr.shared.exception.RegraNegocioException;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class ServicoDeOperadoraTest {

    @Mock
    private OperadoraRepository operadoraRepository;

    @Mock
    private PlanoRepository planoRepository;

    @InjectMocks
    private ServicoDeOperadora servicoDeOperadora;

    @Test
    void criarComCnpjExistenteDeveSerErroDeNegocio() {
        given(operadoraRepository.contarPorCnpj("11222333000181", null)).willReturn(1L);

        assertThatThrownBy(() -> servicoDeOperadora.criar(requisicao("11222333000181", "301000", true)))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("Já existe operadora com este CNPJ!");

        verify(operadoraRepository, never()).save(any());
    }

    @Test
    void criarComCodigoAnsExistenteDeveSerErroDeNegocio() {
        given(operadoraRepository.contarPorCodigoAns("301000", null)).willReturn(1L);

        assertThatThrownBy(() -> servicoDeOperadora.criar(requisicao("11222333000181", "301000", true)))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("Já existe operadora com este código na ANS!");

        verify(operadoraRepository, never()).save(any());
    }

    @Test
    void criarDeveLimparPontuacaoDoCnpj() {
        given(operadoraRepository.save(any())).willAnswer(invocacao -> invocacao.getArgument(0));

        servicoDeOperadora.criar(requisicao("11.222.333/0001-81", "301000", true));

        assertThat(capturarSalva().getCnpj()).isEqualTo("11222333000181");
    }

    @Test
    void criarDeveGravarNomeECodigoSemEspacosEmVolta() {
        given(operadoraRepository.save(any())).willAnswer(invocacao -> invocacao.getArgument(0));

        servicoDeOperadora.criar(new OperadoraRequest(true, "11222333000181", "  301000  ", "  Unimed Nacional  "));

        Operadora salva = capturarSalva();
        assertThat(salva.getNome()).isEqualTo("Unimed Nacional");
        assertThat(salva.getCodigoAns()).isEqualTo("301000");
    }

    @Test
    void criarDeveNascerComOAtivoDaRequisicao() {
        given(operadoraRepository.save(any())).willAnswer(invocacao -> invocacao.getArgument(0));

        servicoDeOperadora.criar(requisicao("11222333000181", "301000", false));

        assertThat(capturarSalva().isAtivo()).isFalse();
    }

    @Test
    void atualizarIdInexistenteDeveSerRecursoNaoEncontrado() {
        given(operadoraRepository.findById(99L)).willReturn(Optional.empty());

        assertThatThrownBy(() -> servicoDeOperadora.atualizar(99L, requisicao("11222333000181", "301000", true)))
                .isInstanceOf(RecursoNaoEncontradoException.class)
                .hasMessage("Operadora não encontrada!");
    }

    @Test
    void atualizarDeveIgnorarAPropriaOperadoraNaChecagemDeDuplicidade() {
        given(operadoraRepository.findById(7L)).willReturn(Optional.of(existente()));
        given(operadoraRepository.save(any())).willAnswer(invocacao -> invocacao.getArgument(0));

        servicoDeOperadora.atualizar(7L, requisicao("11222333000181", "301000", true));

        verify(operadoraRepository).contarPorCnpj("11222333000181", 7L);
        verify(operadoraRepository).contarPorCodigoAns("301000", 7L);
    }

    @Test
    void atualizarDeveTrocarOsDadosDaOperadora() {
        given(operadoraRepository.findById(7L)).willReturn(Optional.of(existente()));
        given(operadoraRepository.save(any())).willAnswer(invocacao -> invocacao.getArgument(0));

        servicoDeOperadora.atualizar(7L, new OperadoraRequest(false, "19131243000197", "326305", "Amil"));

        Operadora salva = capturarSalva();
        assertThat(salva.getCnpj()).isEqualTo("19131243000197");
        assertThat(salva.getCodigoAns()).isEqualTo("326305");
        assertThat(salva.getNome()).isEqualTo("Amil");
        assertThat(salva.isAtivo()).isFalse();
    }

    @Test
    void excluirIdInexistenteDeveSerRecursoNaoEncontrado() {
        given(operadoraRepository.findById(99L)).willReturn(Optional.empty());

        assertThatThrownBy(() -> servicoDeOperadora.excluir(99L))
                .isInstanceOf(RecursoNaoEncontradoException.class)
                .hasMessage("Operadora não encontrada!");

        verify(operadoraRepository, never()).delete(any());
    }

    @Test
    void excluirDeveApagarDoBanco() {
        Operadora operadora = existente();
        given(operadoraRepository.findById(7L)).willReturn(Optional.of(operadora));

        servicoDeOperadora.excluir(7L);

        verify(operadoraRepository).delete(operadora);
    }

    @Test
    void excluirOperadoraComPlanosDeveSerErroDeNegocio() {
        given(operadoraRepository.findById(7L)).willReturn(Optional.of(existente()));
        given(planoRepository.contarPorOperadora(7L)).willReturn(2L);

        assertThatThrownBy(() -> servicoDeOperadora.excluir(7L))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("Não é possível excluir: a operadora tem planos vinculados!");

        verify(operadoraRepository, never()).delete(any());
    }

    @Test
    void selecaoDeveDevolverSomenteIdENome() {
        given(operadoraRepository.listarParaSelecao()).willReturn(List.of(existente()));

        List<OperadoraSelecaoResponse> selecao = servicoDeOperadora.selecao();

        assertThat(selecao).containsExactly(new OperadoraSelecaoResponse(7L, "Unimed Nacional"));
    }

    private Operadora capturarSalva() {
        ArgumentCaptor<Operadora> capturado = ArgumentCaptor.forClass(Operadora.class);
        verify(operadoraRepository).save(capturado.capture());
        return capturado.getValue();
    }

    private OperadoraRequest requisicao(String cnpj, String codigoAns, boolean ativo) {
        return new OperadoraRequest(ativo, cnpj, codigoAns, "Unimed Nacional");
    }

    private Operadora existente() {
        return Operadora.builder()
                .ativo(true)
                .cnpj("11222333000181")
                .codigoAns("301000")
                .id(7L)
                .nome("Unimed Nacional")
                .build();
    }
}
