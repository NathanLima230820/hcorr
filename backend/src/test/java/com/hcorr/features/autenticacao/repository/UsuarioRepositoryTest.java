package com.hcorr.features.autenticacao.repository;

import static org.assertj.core.api.Assertions.assertThat;

import com.hcorr.features.autenticacao.entity.Usuario;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.test.context.ActiveProfiles;

@DataJpaTest
@ActiveProfiles("test")
class UsuarioRepositoryTest {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Test
    void deveEncontrarUsuarioPeloLogin() {
        usuarioRepository.save(Usuario.builder()
                .ativo(true)
                .login("admin")
                .nome("Administrador")
                .senha("hash-qualquer")
                .build());

        assertThat(usuarioRepository.buscarPorLogin("admin"))
                .isPresent()
                .get()
                .extracting(Usuario::getNome)
                .isEqualTo("Administrador");
    }

    @Test
    void naoDeveEncontrarLoginInexistente() {
        assertThat(usuarioRepository.buscarPorLogin("fantasma")).isEmpty();
    }
}
