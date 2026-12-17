package com.hcorr.common.repository;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.hcorr.common.entity.Acomodacao;
import com.hcorr.common.entity.Operadora;
import com.hcorr.common.entity.Plano;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.test.context.ActiveProfiles;

@DataJpaTest
@ActiveProfiles("test")
class PlanoRepositoryTest {

    @Autowired
    private OperadoraRepository operadoraRepository;

    @Autowired
    private PlanoRepository planoRepository;

    private Operadora amil;

    private Operadora unimed;

    @BeforeEach
    void prepararPlanos() {
        unimed = operadoraRepository.save(operadora("Unimed Nacional", "11222333000181", "301000"));
        amil = operadoraRepository.save(operadora("Amil Assistência", "19131243000197", "326305"));

        planoRepository.save(plano("Unimed Essencial", "471234561", true, unimed));
        planoRepository.save(plano("Amil 400", "481111112", true, amil));
        planoRepository.save(plano("Amil Antigo", "482222223", false, amil));
    }

    @Test
    void listagemSemFiltroDeveTrazerTodosOrdenadosPorNomeComAOperadora() {
        Page<Plano> pagina = planoRepository.listar(false, null, PageRequest.of(0, 100));

        assertThat(pagina.getTotalElements()).isEqualTo(3);
        assertThat(pagina.getContent()).extracting(Plano::getNome)
                .containsExactly("Amil 400", "Amil Antigo", "Unimed Essencial");
        assertThat(pagina.getContent().get(2).getOperadora().getNome()).isEqualTo("Unimed Nacional");
    }

    @Test
    void apenasAtivosDeveEsconderOsInativos() {
        Page<Plano> pagina = planoRepository.listar(true, null, PageRequest.of(0, 100));

        assertThat(pagina.getContent()).extracting(Plano::getNome)
                .containsExactly("Amil 400", "Unimed Essencial");
    }

    @Test
    void termoDeveBuscarPorParteDoNomeDaOperadora() {
        Page<Plano> pagina = planoRepository.listar(false, "unimed nac", PageRequest.of(0, 100));

        assertThat(pagina.getContent()).extracting(Plano::getNome).containsExactly("Unimed Essencial");
    }

    @Test
    void termoDeveBuscarPorParteDoCodigoAns() {
        Page<Plano> pagina = planoRepository.listar(false, "48111", PageRequest.of(0, 100));

        assertThat(pagina.getContent()).extracting(Plano::getNome).containsExactly("Amil 400");
    }

    @Test
    void listagemDevePaginarComContagemCorreta() {
        Page<Plano> primeira = planoRepository.listar(false, null, PageRequest.of(0, 2));

        assertThat(primeira.getContent()).hasSize(2);
        assertThat(primeira.getTotalElements()).isEqualTo(3);
        assertThat(primeira.isLast()).isFalse();
    }

    @Test
    void bancoDeveAceitarAcomodacaoAmbulatorial() {
        Plano ambulatorial = plano("Unimed Consultas", "471000009", true, unimed);
        ambulatorial.setAcomodacao(Acomodacao.AMBULATORIAL);

        Long id = planoRepository.saveAndFlush(ambulatorial).getId();

        assertThat(planoRepository.findById(id).orElseThrow().getAcomodacao()).isEqualTo(Acomodacao.AMBULATORIAL);
    }

    @Test
    void deveContarPlanosPorOperadora() {
        assertThat(planoRepository.contarPorOperadora(amil.getId())).isEqualTo(2);
        assertThat(planoRepository.contarPorOperadora(unimed.getId())).isEqualTo(1);
    }

    @Test
    void deveContarCodigoAnsIgnorandoOProprioId() {
        Long id = planoRepository.listar(false, "471234561", PageRequest.of(0, 1))
                .getContent().getFirst().getId();

        assertThat(planoRepository.contarPorCodigoAns("471234561", null)).isEqualTo(1);
        assertThat(planoRepository.contarPorCodigoAns("471234561", id)).isZero();
    }

    @Test
    void buscarParaEdicaoDeveTrazerAOperadoraJunto() {
        Long id = planoRepository.listar(false, "471234561", PageRequest.of(0, 1))
                .getContent().getFirst().getId();

        Plano plano = planoRepository.buscarParaEdicao(id).orElseThrow();

        assertThat(plano.getOperadora().getNome()).isEqualTo("Unimed Nacional");
        assertThat(plano.getAcomodacao()).isEqualTo(Acomodacao.ENFERMARIA);
    }

    @Test
    void bancoDeveRecusarApagarOperadoraComPlanos() {
        assertThatThrownBy(() -> {
            planoRepository.flush();
            operadoraRepository.deleteAllByIdInBatch(List.of(amil.getId()));
        }).isInstanceOf(DataIntegrityViolationException.class);
    }

    private Operadora operadora(String nome, String cnpj, String codigoAns) {
        return Operadora.builder()
                .ativo(true)
                .cnpj(cnpj)
                .codigoAns(codigoAns)
                .nome(nome)
                .build();
    }

    private Plano plano(String nome, String codigoAns, boolean ativo, Operadora operadora) {
        return Plano.builder()
                .acomodacao(Acomodacao.ENFERMARIA)
                .ativo(ativo)
                .codigoAns(codigoAns)
                .nome(nome)
                .operadora(operadora)
                .build();
    }
}
