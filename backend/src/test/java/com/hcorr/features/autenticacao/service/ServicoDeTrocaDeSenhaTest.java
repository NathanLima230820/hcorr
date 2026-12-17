package com.hcorr.features.autenticacao.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

import com.hcorr.common.entity.ParametroGeral;
import com.hcorr.common.entity.Usuario;
import com.hcorr.common.repository.ParametroGeralRepository;
import com.hcorr.common.repository.UsuarioRepository;
import com.hcorr.features.autenticacao.dto.request.TrocaDeSenhaRequest;
import com.hcorr.shared.exception.RegraNegocioException;
import com.hcorr.shared.security.UsuarioAutenticado;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.security.crypto.password.PasswordEncoder;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class ServicoDeTrocaDeSenhaTest {

    @Mock
    private PasswordEncoder codificadorDeSenha;

    @Mock
    private ParametroGeralRepository parametroGeralRepository;

    @InjectMocks
    private ServicoDeTrocaDeSenha servicoDeTrocaDeSenha;

    @Mock
    private UsuarioAutenticado usuarioAutenticado;

    private Usuario usuario;

    @Mock
    private UsuarioRepository usuarioRepository;

    @BeforeEach
    void prepararUsuario() {
        usuario = Usuario.builder().ativo(true).login("nlima").senha("hash-atual").trocarSenha(true).build();
        given(usuarioAutenticado.login()).willReturn(Optional.of("nlima"));
        given(usuarioRepository.buscarPorLogin("nlima")).willReturn(Optional.of(usuario));
        given(parametroGeralRepository.buscar())
                .willReturn(Optional.of(ParametroGeral.builder().senhaPadraoVendedor("hash-padrao").build()));
        given(codificadorDeSenha.matches("atual123", "hash-atual")).willReturn(true);
    }

    @Test
    void trocaValidaDeveGravarOHashETirarAPendencia() {
        given(codificadorDeSenha.encode("nova123")).willReturn("hash-novo");

        servicoDeTrocaDeSenha.trocar(new TrocaDeSenhaRequest("nova123", "atual123"));

        assertThat(usuario.getSenha()).isEqualTo("hash-novo");
        assertThat(usuario.isTrocarSenha()).isFalse();
        verify(usuarioRepository).save(usuario);
    }

    @Test
    void senhaAtualErradaDeveSerCriticada() {
        assertThatThrownBy(() -> servicoDeTrocaDeSenha.trocar(new TrocaDeSenhaRequest("nova123", "errada")))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("A senha atual não confere!");
        verify(usuarioRepository, never()).save(any());
    }

    @Test
    void novaSenhaIgualAAtualDeveSerCriticada() {
        assertThatThrownBy(() -> servicoDeTrocaDeSenha.trocar(new TrocaDeSenhaRequest("atual123", "atual123")))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("A nova senha deve ser diferente da atual!");
    }

    @Test
    void novaSenhaIgualAPadraoDeveSerCriticada() {
        given(codificadorDeSenha.matches("padrao123", "hash-padrao")).willReturn(true);

        assertThatThrownBy(() -> servicoDeTrocaDeSenha.trocar(new TrocaDeSenhaRequest("padrao123", "atual123")))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("A nova senha não pode ser a senha padrão!");
    }
}
