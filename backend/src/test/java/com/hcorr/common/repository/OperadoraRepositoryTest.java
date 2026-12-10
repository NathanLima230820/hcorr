package com.hcorr.common.repository;

import static org.assertj.core.api.Assertions.assertThat;

import com.hcorr.common.entity.Operadora;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.test.context.ActiveProfiles;

@DataJpaTest
@ActiveProfiles("test")
class OperadoraRepositoryTest {

    @Autowired
    private OperadoraRepository operadoraRepository;

    @BeforeEach
    void prepararOperadoras() {
        operadoraRepository.save(operadora("Unimed Nacional", "11222333000181", "301000", true));
        operadoraRepository.save(operadora("Amil Assistência", "19131243000197", "326305", true));
        operadoraRepository.save(operadora("Bradesco Antiga", "12345678000195", "005711", false));
    }

    @Test
    void listagemSemFiltroDeveTrazerTodasOrdenadasPorNome() {
        Page<Operadora> pagina = operadoraRepository.listar(false, null, PageRequest.of(0, 100));

        assertThat(pagina.getTotalElements()).isEqualTo(3);
        assertThat(pagina.getContent()).extracting(Operadora::getNome)
                .containsExactly("Amil Assistência", "Bradesco Antiga", "Unimed Nacional");
    }

    @Test
    void apenasAtivasDeveEsconderAsInativas() {
        Page<Operadora> pagina = operadoraRepository.listar(true, null, PageRequest.of(0, 100));

        assertThat(pagina.getContent()).extracting(Operadora::getNome)
                .containsExactly("Amil Assistência", "Unimed Nacional");
    }

    @Test
    void termoDeveBuscarPorParteDoNome() {
        Page<Operadora> pagina = operadoraRepository.listar(false, "unimed", PageRequest.of(0, 100));

        assertThat(pagina.getContent()).extracting(Operadora::getNome).containsExactly("Unimed Nacional");
    }

    @Test
    void termoDeveBuscarPorParteDoCnpj() {
        Page<Operadora> pagina = operadoraRepository.listar(false, "1913124", PageRequest.of(0, 100));

        assertThat(pagina.getContent()).extracting(Operadora::getNome).containsExactly("Amil Assistência");
    }

    @Test
    void termoDeveBuscarPorParteDoCodigoAns() {
        Page<Operadora> pagina = operadoraRepository.listar(false, "3263", PageRequest.of(0, 100));

        assertThat(pagina.getContent()).extracting(Operadora::getNome).containsExactly("Amil Assistência");
    }

    @Test
    void listagemDevePaginar() {
        Page<Operadora> primeira = operadoraRepository.listar(false, null, PageRequest.of(0, 2));

        assertThat(primeira.getContent()).hasSize(2);
        assertThat(primeira.getTotalElements()).isEqualTo(3);
        assertThat(primeira.isLast()).isFalse();

        Page<Operadora> segunda = operadoraRepository.listar(false, null, PageRequest.of(1, 2));

        assertThat(segunda.getContent()).hasSize(1);
        assertThat(segunda.isLast()).isTrue();
    }

    @Test
    void selecaoDeveTrazerApenasAsAtivasOrdenadasPorNome() {
        assertThat(operadoraRepository.listarParaSelecao()).extracting(Operadora::getNome)
                .containsExactly("Amil Assistência", "Unimed Nacional");
    }

    @Test
    void deveContarCnpjIgnorandoOProprioId() {
        Long id = operadoraRepository.listarParaSelecao().stream()
                .filter(operadora -> operadora.getCnpj().equals("11222333000181"))
                .findFirst()
                .orElseThrow()
                .getId();

        assertThat(operadoraRepository.contarPorCnpj("11222333000181", null)).isEqualTo(1);
        assertThat(operadoraRepository.contarPorCnpj("11222333000181", id)).isZero();
    }

    @Test
    void deveContarCodigoAnsIgnorandoOProprioId() {
        Long id = operadoraRepository.listarParaSelecao().stream()
                .filter(operadora -> operadora.getCodigoAns().equals("301000"))
                .findFirst()
                .orElseThrow()
                .getId();

        assertThat(operadoraRepository.contarPorCodigoAns("301000", null)).isEqualTo(1);
        assertThat(operadoraRepository.contarPorCodigoAns("301000", id)).isZero();
    }

    private Operadora operadora(String nome, String cnpj, String codigoAns, boolean ativo) {
        return Operadora.builder()
                .ativo(ativo)
                .cnpj(cnpj)
                .codigoAns(codigoAns)
                .nome(nome)
                .build();
    }
}
