package com.hcorr.common.repository;

import static org.assertj.core.api.Assertions.assertThat;

import com.hcorr.common.entity.Cliente;
import com.hcorr.common.entity.Sexo;
import com.hcorr.common.entity.TipoDePessoa;
import java.time.LocalDate;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.test.context.ActiveProfiles;

@DataJpaTest
@ActiveProfiles("test")
class ClienteRepositoryTest {

    @Autowired
    private ClienteRepository clienteRepository;

    private Cliente mariana;

    @BeforeEach
    void prepararClientes() {
        mariana = clienteRepository.save(Cliente.builder()
                .ativo(true)
                .dataNascimento(LocalDate.of(1990, 5, 10))
                .documento("52998224725")
                .email("mariana@exemplo.com.br")
                .nome("Mariana Souza")
                .sexo(Sexo.FEMININO)
                .tipo(TipoDePessoa.PESSOA_FISICA)
                .build());
        clienteRepository.save(Cliente.builder()
                .ativo(true)
                .documento("11222333000181")
                .nome("Acme Comércio Ltda")
                .nomeFantasia("Mercado Acme")
                .tipo(TipoDePessoa.PESSOA_JURIDICA)
                .build());
        clienteRepository.save(Cliente.builder()
                .ativo(false)
                .documento("19131243000197")
                .nome("Antiga Indústria SA")
                .tipo(TipoDePessoa.PESSOA_JURIDICA)
                .build());
    }

    @Test
    void listagemDeveOrdenarPorNomeEApenasAtivosDeveFiltrar() {
        assertThat(clienteRepository.listar(false, null, PageRequest.of(0, 100)).getContent())
                .extracting(Cliente::getNome)
                .containsExactly("Acme Comércio Ltda", "Antiga Indústria SA", "Mariana Souza");
        assertThat(clienteRepository.listar(true, null, PageRequest.of(0, 100)).getContent())
                .extracting(Cliente::getNome)
                .containsExactly("Acme Comércio Ltda", "Mariana Souza");
    }

    @Test
    void termoDeveBuscarPorNomeFantasiaEmailEDocumento() {
        assertThat(nomesCom("mercado")).containsExactly("Acme Comércio Ltda");
        assertThat(nomesCom("mariana@")).containsExactly("Mariana Souza");
        assertThat(nomesCom("1913124")).containsExactly("Antiga Indústria SA");
    }

    @Test
    void deveContarDocumentoIgnorandoOProprioId() {
        assertThat(clienteRepository.contarPorDocumento("52998224725", null)).isEqualTo(1);
        assertThat(clienteRepository.contarPorDocumento("52998224725", mariana.getId())).isZero();
    }

    @Test
    void deveGuardarOsEnumsComoTexto() {
        Cliente salvo = clienteRepository.findById(mariana.getId()).orElseThrow();

        assertThat(salvo.getTipo()).isEqualTo(TipoDePessoa.PESSOA_FISICA);
        assertThat(salvo.getSexo()).isEqualTo(Sexo.FEMININO);
        assertThat(salvo.getDataNascimento()).isEqualTo(LocalDate.of(1990, 5, 10));
    }

    private java.util.List<String> nomesCom(String termo) {
        Page<Cliente> pagina = clienteRepository.listar(false, termo, PageRequest.of(0, 100));
        return pagina.getContent().stream().map(Cliente::getNome).toList();
    }
}
