package com.hcorr.features.autenticacao.service;

import com.hcorr.common.entity.PerfilAcesso;
import com.hcorr.common.entity.Usuario;
import com.hcorr.common.repository.PerfilAcessoRepository;
import com.hcorr.common.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.core.env.Environment;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Profile("dev")
@RequiredArgsConstructor
@Slf4j
public class SemeadorDeAdmin implements ApplicationRunner {

    private static final String LOGIN_PADRAO = "admin";
    private static final String NOME_PADRAO = "Administrador";
    private static final String SENHA_PADRAO = "admin";

    private final Environment ambiente;
    private final PasswordEncoder codificadorDeSenha;
    private final PerfilAcessoRepository perfilAcessoRepository;
    private final UsuarioRepository usuarioRepository;

    @Override
    @Transactional
    public void run(ApplicationArguments argumentos) {
        if (usuarioRepository.count() > 0) {
            return;
        }

        String login = ambiente.getProperty("hcorr.admin.login", LOGIN_PADRAO);
        String senha = ambiente.getProperty("hcorr.admin.senha", SENHA_PADRAO);

        PerfilAcesso administrador = perfilAcessoRepository.buscarAdministrador()
                .orElseThrow(() -> new IllegalStateException("Perfil Administrador ausente: confira a migration V6"));

        usuarioRepository.save(Usuario.builder()
                .ativo(true)
                .login(login)
                .nome(NOME_PADRAO)
                .perfilAcesso(administrador)
                .senha(codificadorDeSenha.encode(senha))
                .build());

        log.info("Usuário inicial '{}' criado no perfil dev", login);
    }
}
