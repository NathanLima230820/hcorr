package com.hcorr.features.tabelascomissao.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.hcorr.features.tabelascomissao.dto.request.ParcelaRequest;
import com.hcorr.features.tabelascomissao.dto.request.TabelaComissaoRequest;
import com.hcorr.features.tabelascomissao.dto.response.TabelaComissaoEditarResponse;
import com.hcorr.features.tabelascomissao.dto.response.TabelaComissaoResponse;
import com.hcorr.shared.exception.RegraNegocioException;
import jakarta.persistence.EntityManager;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.ActiveProfiles;

@DataJpaTest
@ActiveProfiles("test")
@Import(ServicoDeTabelaComissao.class)
class ServicoDeTabelaComissaoBancoTest {

    @Autowired
    private EntityManager entityManager;

    @Autowired
    private ServicoDeTabelaComissao servico;

    @Test
    void criarDeveGravarAsParcelasEOUltimoComoVitalicio() {
        TabelaComissaoResponse criada = servico.criar(requisicao("Padrão Unimed", List.of(
                parcela("200.00", "100.00"),
                parcela("100.00", "50.00"),
                parcela("2.00", "10.00"))));
        limpar();

        TabelaComissaoEditarResponse edicao = servico.editar(criada.id());
        assertThat(edicao.parcelas()).hasSize(3);
        assertThat(edicao.parcelas().get(0).numero()).isEqualTo(1);
        assertThat(edicao.parcelas().get(0).percentualCorretora()).isEqualByComparingTo("200.00");
        assertThat(edicao.parcelas().get(1).numero()).isEqualTo(2);
        assertThat(edicao.parcelas().get(2).vitalicio()).isTrue();
        assertThat(edicao.parcelas().get(2).numero()).isNull();
        assertThat(edicao.parcelas().get(2).percentualVendedor()).isEqualByComparingTo("10.00");
    }

    @Test
    void atualizarComMaisOuMenosLinhasDeveManterOVitalicioNoFim() {
        TabelaComissaoResponse criada = servico.criar(requisicao("Padrão Unimed", List.of(
                parcela("200.00", "100.00"),
                parcela("100.00", "50.00"),
                parcela("2.00", "10.00"))));
        limpar();

        servico.atualizar(criada.id(), requisicao("Padrão Unimed", List.of(
                parcela("200.00", "100.00"),
                parcela("100.00", "50.00"),
                parcela("50.00", "20.00"),
                parcela("2.00", "10.00"))));
        limpar();
        assertThat(servico.editar(criada.id()).parcelas()).hasSize(4)
                .last().satisfies(parcela -> assertThat(parcela.vitalicio()).isTrue());

        servico.atualizar(criada.id(), requisicao("Padrão Unimed", List.of(
                parcela("300.00", "100.00"),
                parcela("3.00", "10.00"))));
        limpar();
        TabelaComissaoEditarResponse edicao = servico.editar(criada.id());
        assertThat(edicao.parcelas()).hasSize(2);
        assertThat(edicao.parcelas().get(0).vitalicio()).isFalse();
        assertThat(edicao.parcelas().get(1).vitalicio()).isTrue();
    }

    @Test
    void nomeRepetidoEVigenciaInvertidaDevemSerCriticados() {
        servico.criar(requisicao("Padrão Unimed", List.of(parcela("200.00", "100.00"), parcela("2.00", "10.00"))));

        assertThatThrownBy(() -> servico.criar(requisicao(" padrão unimed ",
                List.of(parcela("200.00", "100.00"), parcela("2.00", "10.00")))))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("Já existe tabela de comissão com este nome!");

        assertThatThrownBy(() -> servico.criar(new TabelaComissaoRequest(true, "Outra",
                List.of(parcela("200.00", "100.00"), parcela("2.00", "10.00")),
                LocalDate.of(2026, 12, 31), LocalDate.of(2027, 1, 1))))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("O fim da vigência não pode ser antes do início!");
    }

    private TabelaComissaoRequest requisicao(String nome, List<ParcelaRequest> parcelas) {
        return new TabelaComissaoRequest(true, nome, parcelas, null, LocalDate.of(2027, 1, 1));
    }

    private ParcelaRequest parcela(String corretora, String vendedor) {
        return new ParcelaRequest(new BigDecimal(corretora), new BigDecimal(vendedor));
    }

    private void limpar() {
        entityManager.flush();
        entityManager.clear();
    }
}
