package com.hcorr.features.tabelaspreco.service;

import static org.assertj.core.api.Assertions.assertThat;

import com.hcorr.common.entity.Acomodacao;
import com.hcorr.common.entity.Operadora;
import com.hcorr.common.entity.Plano;
import com.hcorr.common.repository.OperadoraRepository;
import com.hcorr.common.repository.PlanoRepository;
import com.hcorr.common.repository.TabelaPrecoRepository;
import com.hcorr.features.tabelaspreco.dto.request.FaixaRequest;
import com.hcorr.features.tabelaspreco.dto.request.TabelaPrecoRequest;
import com.hcorr.features.tabelaspreco.dto.request.ValorRequest;
import com.hcorr.features.tabelaspreco.dto.response.TabelaPrecoEditarResponse;
import jakarta.persistence.EntityManager;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.context.annotation.Import;
import org.springframework.data.domain.PageRequest;
import org.springframework.test.context.ActiveProfiles;

@DataJpaTest
@ActiveProfiles("test")
@Import(ServicoDeTabelaPreco.class)
class ServicoDeTabelaPrecoBancoTest {

    private static final int[][] FAIXAS_ANS = {
        {0, 18}, {19, 23}, {24, 28}, {29, 33}, {34, 38}, {39, 43}, {44, 48}, {49, 53}, {54, 58}, {59, -1}};

    @Autowired
    private EntityManager entityManager;

    private Plano apartamento;

    private Plano enfermaria;

    @Autowired
    private OperadoraRepository operadoraRepository;

    private Operadora operadora;

    @Autowired
    private PlanoRepository planoRepository;

    @Autowired
    private ServicoDeTabelaPreco servico;

    @Autowired
    private TabelaPrecoRepository tabelaPrecoRepository;

    @BeforeEach
    void preparar() {
        operadora = operadoraRepository.save(Operadora.builder()
                .ativo(true).cnpj("11222333000181").codigoAns("301000").nome("Unimed Vitória").build());
        enfermaria = planoRepository.save(plano("Regional Enfermaria", "485100205", Acomodacao.ENFERMARIA));
        apartamento = planoRepository.save(plano("Regional Apartamento", "485101203", Acomodacao.APARTAMENTO));
    }

    @Test
    void criarDeveGravarFaixasEValoresEEditarDeveDevolverTudo() {
        Long id = servico.criar(requisicao("Compulsório", faixas(FAIXAS_ANS, List.of(enfermaria, apartamento)),
                List.of(enfermaria.getId(), apartamento.getId()))).id();
        limpar();

        TabelaPrecoEditarResponse tabela = servico.editar(id);

        assertThat(tabela.faixas()).hasSize(10);
        assertThat(tabela.faixas().getFirst().idadeInicial()).isZero();
        assertThat(tabela.faixas().getLast().idadeFinal()).isNull();
        assertThat(tabela.faixas().getFirst().valores()).hasSize(2);
        assertThat(tabela.faixas().get(9).valores().getFirst().valor()).isEqualByComparingTo("1009.00");
        assertThat(tabela.planos()).extracting(planoDaTabela -> planoDaTabela.nome())
                .containsExactly("Regional Apartamento", "Regional Enfermaria");
        assertThat(tabela.operadoraNome()).isEqualTo("Unimed Vitória");
    }

    @Test
    void atualizarDeveEncolherAsFaixasETirarUmPlanoSemQuebrarAsRestricoes() {
        Long id = servico.criar(requisicao("Livre adesão", faixas(FAIXAS_ANS, List.of(enfermaria, apartamento)),
                List.of(enfermaria.getId(), apartamento.getId()))).id();
        limpar();

        int[][] tres = {{0, 43}, {44, 58}, {59, -1}};
        servico.atualizar(id, requisicao("Livre adesão", faixas(tres, List.of(apartamento)),
                List.of(apartamento.getId())));
        limpar();

        TabelaPrecoEditarResponse tabela = servico.editar(id);
        assertThat(tabela.faixas()).extracting(TabelaPrecoEditarResponse.Faixa::idadeFinal)
                .containsExactly(43, 58, null);
        assertThat(tabela.faixas()).allSatisfy(faixa -> assertThat(faixa.valores())
                .extracting(TabelaPrecoEditarResponse.Valor::planoId)
                .containsExactly(apartamento.getId()));
        assertThat(tabela.planos()).hasSize(1);
    }

    @Test
    void atualizarDevePoderAumentarAsFaixas() {
        int[][] duas = {{0, 58}, {59, -1}};
        Long id = servico.criar(requisicao("Pequena", faixas(duas, List.of(enfermaria)),
                List.of(enfermaria.getId()))).id();
        limpar();

        servico.atualizar(id, requisicao("Pequena", faixas(FAIXAS_ANS, List.of(enfermaria)),
                List.of(enfermaria.getId())));
        limpar();

        assertThat(servico.editar(id).faixas()).hasSize(10);
    }

    @Test
    void contarPorPlanoEListagemDevemEnxergarATabela() {
        Long id = servico.criar(requisicao("Compulsório", faixas(FAIXAS_ANS, List.of(enfermaria)),
                List.of(enfermaria.getId()))).id();
        limpar();

        assertThat(tabelaPrecoRepository.contarPorPlano(enfermaria.getId())).isEqualTo(1);
        assertThat(tabelaPrecoRepository.contarPorPlano(apartamento.getId())).isZero();
        assertThat(tabelaPrecoRepository.listar(false, "vitória", PageRequest.of(0, 10)).getContent())
                .extracting(tabela -> tabela.getId())
                .containsExactly(id);
    }

    @Test
    void excluirDeveApagarFaixasEValoresJunto() {
        Long id = servico.criar(requisicao("Compulsório", faixas(FAIXAS_ANS, List.of(enfermaria)),
                List.of(enfermaria.getId()))).id();
        limpar();

        servico.excluir(id);
        limpar();

        assertThat(tabelaPrecoRepository.findById(id)).isEmpty();
        assertThat(tabelaPrecoRepository.contarPorPlano(enfermaria.getId())).isZero();
    }

    private void limpar() {
        entityManager.flush();
        entityManager.clear();
    }

    private TabelaPrecoRequest requisicao(String nome, List<FaixaRequest> faixas, List<Long> planoIds) {
        return new TabelaPrecoRequest(true, faixas, nome, operadora.getId(), planoIds, null,
                LocalDate.of(2027, 1, 1));
    }

    private List<FaixaRequest> faixas(int[][] limites, List<Plano> planos) {
        List<FaixaRequest> faixas = new ArrayList<>();
        for (int indice = 0; indice < limites.length; indice++) {
            BigDecimal valor = BigDecimal.valueOf(100 + indice * 101L);
            List<ValorRequest> valores = planos.stream()
                    .map(plano -> new ValorRequest(plano.getId(), valor))
                    .toList();
            Integer fim = limites[indice][1] < 0 ? null : limites[indice][1];
            faixas.add(new FaixaRequest(fim, limites[indice][0], valores));
        }
        return faixas;
    }

    private Plano plano(String nome, String codigoAns, Acomodacao acomodacao) {
        return Plano.builder()
                .acomodacao(acomodacao).ativo(true).codigoAns(codigoAns).nome(nome).operadora(operadora).build();
    }
}
