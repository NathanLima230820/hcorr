package com.hcorr.features.planos.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

import com.hcorr.common.entity.Acomodacao;
import com.hcorr.common.entity.Operadora;
import com.hcorr.common.entity.Plano;
import com.hcorr.common.repository.OperadoraRepository;
import com.hcorr.common.repository.PlanoRepository;
import com.hcorr.common.repository.TabelaPrecoRepository;
import com.hcorr.common.repository.VendedorComissaoRepository;
import com.hcorr.features.planos.dto.request.PlanoRequest;
import com.hcorr.features.planos.dto.response.PlanoEditarResponse;
import com.hcorr.shared.exception.RecursoNaoEncontradoException;
import com.hcorr.shared.exception.RegraNegocioException;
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
class ServicoDePlanoTest {

    @Mock
    private OperadoraRepository operadoraRepository;

    @Mock
    private PlanoRepository planoRepository;

    @InjectMocks
    private ServicoDePlano servicoDePlano;

    @Mock
    private TabelaPrecoRepository tabelaPrecoRepository;

    @Mock
    private VendedorComissaoRepository vendedorComissaoRepository;

    @Test
    void excluirPlanoEmComissaoDeVendedorDeveSerErroDeNegocio() {
        given(planoRepository.findById(5L)).willReturn(Optional.of(existente(operadora(1L, true))));
        given(vendedorComissaoRepository.contarPorPlano(5L)).willReturn(1L);

        assertThatThrownBy(() -> servicoDePlano.excluir(5L))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("Não é possível excluir: o plano está em comissões de vendedores!");

        verify(planoRepository, never()).delete(any());
    }

    @Test
    void excluirPlanoEmTabelaDePrecoDeveSerErroDeNegocio() {
        given(planoRepository.findById(5L)).willReturn(Optional.of(existente(operadora(1L, true))));
        given(tabelaPrecoRepository.contarPorPlano(5L)).willReturn(1L);

        assertThatThrownBy(() -> servicoDePlano.excluir(5L))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("Não é possível excluir: o plano está em tabelas de preço!");

        verify(planoRepository, never()).delete(any());
    }

    @Test
    void criarComCodigoAnsExistenteDeveSerErroDeNegocio() {
        given(planoRepository.contarPorCodigoAns("471234561", null)).willReturn(1L);

        assertThatThrownBy(() -> servicoDePlano.criar(requisicao(1L)))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("Já existe plano com este código na ANS!");

        verify(planoRepository, never()).save(any());
    }

    @Test
    void criarComOperadoraInexistenteDeveSerErroDeNegocio() {
        given(operadoraRepository.findById(99L)).willReturn(Optional.empty());

        assertThatThrownBy(() -> servicoDePlano.criar(requisicao(99L)))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("Selecione uma operadora válida!");

        verify(planoRepository, never()).save(any());
    }

    @Test
    void criarComOperadoraInativaDeveSerErroDeNegocio() {
        given(operadoraRepository.findById(1L)).willReturn(Optional.of(operadora(1L, false)));

        assertThatThrownBy(() -> servicoDePlano.criar(requisicao(1L)))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("A operadora selecionada está inativa!");

        verify(planoRepository, never()).save(any());
    }

    @Test
    void criarDeveGravarComAOperadoraESemEspacosEmVolta() {
        Operadora operadora = operadora(1L, true);
        given(operadoraRepository.findById(1L)).willReturn(Optional.of(operadora));
        given(planoRepository.save(any())).willAnswer(invocacao -> invocacao.getArgument(0));

        servicoDePlano.criar(new PlanoRequest(Acomodacao.APARTAMENTO, true, " 471234561 ", "  Essencial  ", 1L));

        Plano salvo = capturarSalvo();
        assertThat(salvo.getAcomodacao()).isEqualTo(Acomodacao.APARTAMENTO);
        assertThat(salvo.getNome()).isEqualTo("Essencial");
        assertThat(salvo.getCodigoAns()).isEqualTo("471234561");
        assertThat(salvo.getOperadora()).isSameAs(operadora);
    }

    @Test
    void atualizarIdInexistenteDeveSerRecursoNaoEncontrado() {
        given(planoRepository.findById(99L)).willReturn(Optional.empty());

        assertThatThrownBy(() -> servicoDePlano.atualizar(99L, requisicao(1L)))
                .isInstanceOf(RecursoNaoEncontradoException.class)
                .hasMessage("Plano não encontrado!");
    }

    @Test
    void atualizarMantendoOperadoraInativaDevePassar() {
        given(planoRepository.findById(5L)).willReturn(Optional.of(existente(operadora(1L, false))));
        given(planoRepository.save(any())).willAnswer(invocacao -> invocacao.getArgument(0));

        servicoDePlano.atualizar(5L,
                new PlanoRequest(Acomodacao.APARTAMENTO, false, "471234561", "Essencial Plus", 1L));

        Plano salvo = capturarSalvo();
        assertThat(salvo.getAcomodacao()).isEqualTo(Acomodacao.APARTAMENTO);
        assertThat(salvo.getNome()).isEqualTo("Essencial Plus");
        assertThat(salvo.isAtivo()).isFalse();
        verify(operadoraRepository, never()).findById(any());
    }

    @Test
    void atualizarTrocandoParaOperadoraInativaDeveSerErroDeNegocio() {
        given(planoRepository.findById(5L)).willReturn(Optional.of(existente(operadora(1L, true))));
        given(operadoraRepository.findById(2L)).willReturn(Optional.of(operadora(2L, false)));

        assertThatThrownBy(() -> servicoDePlano.atualizar(5L, requisicao(2L)))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("A operadora selecionada está inativa!");
    }

    @Test
    void atualizarDeveIgnorarOProprioPlanoNaChecagemDeDuplicidade() {
        given(planoRepository.findById(5L)).willReturn(Optional.of(existente(operadora(1L, true))));
        given(planoRepository.save(any())).willAnswer(invocacao -> invocacao.getArgument(0));

        servicoDePlano.atualizar(5L, requisicao(1L));

        verify(planoRepository).contarPorCodigoAns("471234561", 5L);
    }

    @Test
    void editarDeveDevolverIdENomeDaOperadora() {
        given(planoRepository.buscarParaEdicao(5L)).willReturn(Optional.of(existente(operadora(1L, true))));

        PlanoEditarResponse resposta = servicoDePlano.editar(5L);

        assertThat(resposta.operadoraId()).isEqualTo(1L);
        assertThat(resposta.operadoraNome()).isEqualTo("Unimed Nacional");
        assertThat(resposta.acomodacao()).isEqualTo(Acomodacao.ENFERMARIA);
    }

    @Test
    void excluirIdInexistenteDeveSerRecursoNaoEncontrado() {
        given(planoRepository.findById(99L)).willReturn(Optional.empty());

        assertThatThrownBy(() -> servicoDePlano.excluir(99L))
                .isInstanceOf(RecursoNaoEncontradoException.class)
                .hasMessage("Plano não encontrado!");

        verify(planoRepository, never()).delete(any());
    }

    @Test
    void excluirDeveApagarDoBanco() {
        Plano plano = existente(operadora(1L, true));
        given(planoRepository.findById(5L)).willReturn(Optional.of(plano));

        servicoDePlano.excluir(5L);

        verify(planoRepository).delete(plano);
    }

    private Plano capturarSalvo() {
        ArgumentCaptor<Plano> capturado = ArgumentCaptor.forClass(Plano.class);
        verify(planoRepository).save(capturado.capture());
        return capturado.getValue();
    }

    private PlanoRequest requisicao(Long operadoraId) {
        return new PlanoRequest(Acomodacao.ENFERMARIA, true, "471234561", "Essencial", operadoraId);
    }

    private Operadora operadora(Long id, boolean ativo) {
        return Operadora.builder()
                .ativo(ativo)
                .cnpj("11222333000181")
                .codigoAns("301000")
                .id(id)
                .nome("Unimed Nacional")
                .build();
    }

    private Plano existente(Operadora operadora) {
        return Plano.builder()
                .acomodacao(Acomodacao.ENFERMARIA)
                .ativo(true)
                .codigoAns("471234561")
                .id(5L)
                .nome("Essencial")
                .operadora(operadora)
                .build();
    }
}
