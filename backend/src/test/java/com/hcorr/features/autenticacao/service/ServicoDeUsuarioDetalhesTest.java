package com.hcorr.features.autenticacao.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.BDDMockito.given;

import com.hcorr.features.autenticacao.entity.Usuario;
import com.hcorr.features.autenticacao.repository.UsuarioRepository;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;

@ExtendWith(MockitoExtension.class)
class ServicoDeUsuarioDetalhesTest {

    @InjectMocks
    private ServicoDeUsuarioDetalhes servicoDeUsuarioDetalhes;

    @Mock
    private UsuarioRepository usuarioRepository;

    @Test
    void deveCarregarUsuarioAtivoComAHashDoBanco() {
        given(usuarioRepository.buscarPorLogin("admin")).willReturn(Optional.of(usuario(true)));

        UserDetails detalhes = servicoDeUsuarioDetalhes.loadUserByUsername("admin");

        assertThat(detalhes.getUsername()).isEqualTo("admin");
        assertThat(detalhes.getPassword()).isEqualTo("hash-do-banco");
        assertThat(detalhes.isEnabled()).isTrue();
        assertThat(detalhes.getAuthorities()).isEmpty();
    }

    @Test
    void usuarioInativoDeveVirDesabilitado() {
        given(usuarioRepository.buscarPorLogin("admin")).willReturn(Optional.of(usuario(false)));

        UserDetails detalhes = servicoDeUsuarioDetalhes.loadUserByUsername("admin");

        assertThat(detalhes.isEnabled()).isFalse();
    }

    @Test
    void loginInexistenteNaoDeveRevelarQueOUsuarioNaoExiste() {
        given(usuarioRepository.buscarPorLogin("fantasma")).willReturn(Optional.empty());

        assertThatThrownBy(() -> servicoDeUsuarioDetalhes.loadUserByUsername("fantasma"))
                .isInstanceOf(UsernameNotFoundException.class)
                .hasMessage("Usuário ou senha inválidos!");
    }

    private Usuario usuario(boolean ativo) {
        return Usuario.builder()
                .ativo(ativo)
                .id(1L)
                .login("admin")
                .nome("Administrador")
                .senha("hash-do-banco")
                .build();
    }
}
