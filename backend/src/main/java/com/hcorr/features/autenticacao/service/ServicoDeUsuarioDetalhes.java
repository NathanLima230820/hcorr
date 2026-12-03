package com.hcorr.features.autenticacao.service;

import com.hcorr.features.autenticacao.entity.Usuario;
import com.hcorr.features.autenticacao.repository.UsuarioRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ServicoDeUsuarioDetalhes implements UserDetailsService {

    private static final String CREDENCIAL_INVALIDA = "Usuário ou senha inválidos!";

    private final UsuarioRepository usuarioRepository;

    @Override
    @Transactional(readOnly = true)
    public UserDetails loadUserByUsername(String login) {
        Usuario usuario = usuarioRepository.buscarPorLogin(login)
                .orElseThrow(() -> new UsernameNotFoundException(CREDENCIAL_INVALIDA));

        return User.withUsername(usuario.getLogin())
                .password(usuario.getSenha())
                .disabled(!usuario.isAtivo())
                .authorities(List.of())
                .build();
    }
}
