package com.hcorr.features.autenticacao.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;

import com.hcorr.features.autenticacao.dto.request.LoginRequest;
import com.hcorr.features.autenticacao.dto.response.LoginResponse;
import com.hcorr.features.autenticacao.entity.Usuario;
import com.hcorr.features.autenticacao.repository.UsuarioRepository;
import com.hcorr.shared.exception.CredencialInvalidaException;
import com.hcorr.shared.security.ServicoDeToken;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;

@ExtendWith(MockitoExtension.class)
class ServicoDeAutenticacaoTest {

    @Mock
    private AuthenticationManager gerenciadorDeAutenticacao;

    @InjectMocks
    private ServicoDeAutenticacao servicoDeAutenticacao;

    @Mock
    private ServicoDeToken servicoDeToken;

    @Mock
    private UsuarioRepository usuarioRepository;

    @Test
    void credencialCorretaDeveDevolverTokenENomeDoUsuario() {
        given(usuarioRepository.buscarPorLogin("admin")).willReturn(Optional.of(Usuario.builder()
                .ativo(true)
                .login("admin")
                .nome("Administrador")
                .senha("hash-do-banco")
                .build()));
        given(servicoDeToken.gerar("admin", List.of())).willReturn("jwt-de-teste");

        LoginResponse resposta = servicoDeAutenticacao.login(new LoginRequest("admin", "admin"));

        assertThat(resposta.login()).isEqualTo("admin");
        assertThat(resposta.nome()).isEqualTo("Administrador");
        assertThat(resposta.token()).isEqualTo("jwt-de-teste");
    }

    @Test
    void senhaErradaDeveVirarCredencialInvalidaComMensagemGenerica() {
        given(gerenciadorDeAutenticacao.authenticate(any())).willThrow(new BadCredentialsException("ruim"));

        assertThatThrownBy(() -> servicoDeAutenticacao.login(new LoginRequest("admin", "errada")))
                .isInstanceOf(CredencialInvalidaException.class)
                .hasMessage("Usuário ou senha inválidos!");
    }

    @Test
    void usuarioInativoDeveAvisarQueEstaInativo() {
        given(gerenciadorDeAutenticacao.authenticate(any())).willThrow(new DisabledException("inativo"));

        assertThatThrownBy(() -> servicoDeAutenticacao.login(new LoginRequest("admin", "admin")))
                .isInstanceOf(CredencialInvalidaException.class)
                .hasMessage("Usuário inativo!");
    }
}
