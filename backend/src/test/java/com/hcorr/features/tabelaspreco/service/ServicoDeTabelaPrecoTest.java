package com.hcorr.features.tabelaspreco.service;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

import com.hcorr.common.entity.Acomodacao;
import com.hcorr.common.entity.Operadora;
import com.hcorr.common.entity.Plano;
import com.hcorr.common.repository.OperadoraRepository;
import com.hcorr.common.repository.PlanoRepository;
import com.hcorr.common.repository.TabelaPrecoRepository;
import com.hcorr.features.tabelaspreco.dto.request.FaixaRequest;
import com.hcorr.features.tabelaspreco.dto.request.TabelaPrecoRequest;
import com.hcorr.features.tabelaspreco.dto.request.ValorRequest;
import com.hcorr.shared.exception.RecursoNaoEncontradoException;
import com.hcorr.shared.exception.RegraNegocioException;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class ServicoDeTabelaPrecoTest {

    private static final Operadora UNIMED =
            Operadora.builder().ativo(true).id(1L).nome("Unimed").build();

    @Mock
    private OperadoraRepository operadoraRepository;

    @Mock
    private PlanoRepository planoRepository;

    @InjectMocks
    private ServicoDeTabelaPreco servico;

    @Mock
    private TabelaPrecoRepository tabelaPrecoRepository;

    @BeforeEach
    void preparar() {
        given(operadoraRepository.findById(1L)).willReturn(Optional.of(UNIMED));
        given(planoRepository.findAllById(any())).willAnswer(invocacao -> {
            Iterable<Long> ids = invocacao.getArgument(0);
            List<Plano> planos = new java.util.ArrayList<>();
            ids.forEach(id -> {
                if (id == 10L || id == 11L) {
                    planos.add(plano(id, UNIMED));
                }
                if (id == 20L) {
                    planos.add(plano(id, Operadora.builder().id(2L).build()));
                }
            });
            return planos;
        });
        given(tabelaPrecoRepository.save(any())).willAnswer(invocacao -> invocacao.getArgument(0));
    }

    @Test
    void primeiraFaixaForaDoZeroDeveSerErro() {
        assertErro(com(List.of(faixa(1, null, 10L))), "A primeira faixa deve começar em 0 anos!");
    }

    @Test
    void ultimaFaixaFechadaOuFaixaAbertaNoMeioDevemSerErro() {
        assertErro(com(List.of(faixa(0, 18, 10L), faixa(19, 30, 10L))), "A última faixa deve ficar sem idade final!");
        assertErro(com(List.of(faixa(0, null, 10L), faixa(19, null, 10L))),
                "Só a última faixa pode ficar sem idade final!");
    }

    @Test
    void buracoOuSobreposicaoEntreFaixasDevemSerErro() {
        assertErro(com(List.of(faixa(0, 18, 10L), faixa(20, null, 10L))),
                "A faixa 2 deve começar em 19 anos, logo depois da anterior!");
        assertErro(com(List.of(faixa(0, 18, 10L), faixa(18, null, 10L))),
                "A faixa 2 deve começar em 19 anos, logo depois da anterior!");
    }

    @Test
    void faixaInvertidaDeveSerErro() {
        assertErro(com(List.of(faixa(0, 18, 10L), faixa(19, 15, 10L), faixa(16, null, 10L))),
                "A faixa 2 tem a idade final menor que a inicial!");
    }

    @Test
    void valorFaltandoOuDePlanoForaDaTabelaDeveSerErro() {
        TabelaPrecoRequest faltando = new TabelaPrecoRequest(true, List.of(faixa(0, null, 10L)), "Tabela", 1L,
                List.of(10L, 11L), null, LocalDate.of(2027, 1, 1));
        assertErro(faltando, "Informe o valor de todos os planos em todas as faixas!");

        TabelaPrecoRequest sobrando = new TabelaPrecoRequest(true, List.of(faixa(0, null, 10L, 11L)), "Tabela", 1L,
                List.of(10L), null, LocalDate.of(2027, 1, 1));
        assertErro(sobrando, "Informe o valor de todos os planos em todas as faixas!");
    }

    @Test
    void planoDeOutraOperadoraOuRepetidoDeveSerErro() {
        assertErro(new TabelaPrecoRequest(true, List.of(faixa(0, null, 20L)), "Tabela", 1L, List.of(20L), null,
                LocalDate.of(2027, 1, 1)), "Todos os planos devem ser da operadora selecionada!");
        assertErro(new TabelaPrecoRequest(true, List.of(faixa(0, null, 10L)), "Tabela", 1L, List.of(10L, 10L),
                null, LocalDate.of(2027, 1, 1)), "Cada plano pode aparecer uma vez só na tabela!");
    }

    @Test
    void vigenciaInvertidaDeveSerErro() {
        assertErro(new TabelaPrecoRequest(true, List.of(faixa(0, null, 10L)), "Tabela", 1L, List.of(10L),
                LocalDate.of(2026, 12, 31), LocalDate.of(2027, 1, 1)), "O fim da vigência não pode ser antes do início!");
    }

    @Test
    void nomeRepetidoNaMesmaOperadoraDeveSerErro() {
        given(tabelaPrecoRepository.contarPorNome(anyLong(), anyString(), any())).willReturn(1L);

        assertErro(com(List.of(faixa(0, null, 10L))), "Já existe tabela de preço com este nome nesta operadora!");
    }

    @Test
    void operadoraInativaOuInexistenteDeveSerErro() {
        given(operadoraRepository.findById(3L)).willReturn(Optional.of(
                Operadora.builder().ativo(false).id(3L).build()));

        assertErro(new TabelaPrecoRequest(true, List.of(faixa(0, null, 10L)), "Tabela", 3L, List.of(10L), null,
                LocalDate.of(2027, 1, 1)), "A operadora selecionada está inativa!");
        assertErro(new TabelaPrecoRequest(true, List.of(faixa(0, null, 10L)), "Tabela", 9L, List.of(10L), null,
                LocalDate.of(2027, 1, 1)), "Selecione uma operadora válida!");
    }

    @Test
    void editarOuExcluirIdInexistenteDeveSerNaoEncontrado() {
        assertThatThrownBy(() -> servico.editar(99L))
                .isInstanceOf(RecursoNaoEncontradoException.class)
                .hasMessage("Tabela de preço não encontrada!");
        assertThatThrownBy(() -> servico.excluir(99L))
                .isInstanceOf(RecursoNaoEncontradoException.class);
    }

    private void assertErro(TabelaPrecoRequest requisicao, String mensagem) {
        assertThatThrownBy(() -> servico.criar(requisicao))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage(mensagem);
        verify(tabelaPrecoRepository, never()).save(any());
    }

    private TabelaPrecoRequest com(List<FaixaRequest> faixas) {
        return new TabelaPrecoRequest(true, faixas, "Tabela", 1L, List.of(10L), null, LocalDate.of(2027, 1, 1));
    }

    private FaixaRequest faixa(int inicio, Integer fim, Long... planos) {
        List<ValorRequest> valores = java.util.Arrays.stream(planos)
                .map(plano -> new ValorRequest(plano, new BigDecimal("281.81")))
                .toList();
        return new FaixaRequest(fim, inicio, valores);
    }

    private Plano plano(Long id, Operadora operadora) {
        return Plano.builder().acomodacao(Acomodacao.ENFERMARIA).id(id).nome("Plano " + id).operadora(operadora).build();
    }
}
