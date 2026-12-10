package com.hcorr.features.autenticacao.service;

import com.hcorr.common.entity.Usuario;
import com.hcorr.common.repository.UsuarioRepository;
import com.hcorr.features.autenticacao.dto.request.LoginRequest;
import com.hcorr.features.autenticacao.dto.response.LoginResponse;
import com.hcorr.shared.exception.CredencialInvalidaException;
import com.hcorr.shared.security.ServicoDeToken;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ServicoDeAutenticacao {

    private static final String CREDENCIAL_INVALIDA = "Usuário ou senha inválidos!";
    private static final String USUARIO_INATIVO = "Usuário inativo!";

    private final AuthenticationManager gerenciadorDeAutenticacao;
    private final ServicoDeToken servicoDeToken;
    private final UsuarioRepository usuarioRepository;

    @Transactional(readOnly = true)
    public LoginResponse login(LoginRequest requisicao) {
        autenticar(requisicao);

        Usuario usuario = usuarioRepository.buscarComPermissoes(requisicao.login())
                .orElseThrow(() -> new CredencialInvalidaException(CREDENCIAL_INVALIDA));

        return new LoginResponse(usuario.getLogin(), usuario.getNome(),
                usuario.getPerfilAcesso().getNome(),
                AutoridadesDoPerfil.de(usuario.getPerfilAcesso()),
                servicoDeToken.gerar(usuario.getLogin(), List.of()));
    }

    private void autenticar(LoginRequest requisicao) {
        try {
            gerenciadorDeAutenticacao.authenticate(
                    new UsernamePasswordAuthenticationToken(requisicao.login(), requisicao.senha()));
        } catch (DisabledException excecao) {
            throw new CredencialInvalidaException(USUARIO_INATIVO);
        } catch (AuthenticationException excecao) {
            throw new CredencialInvalidaException(CREDENCIAL_INVALIDA);
        }
    }
}
