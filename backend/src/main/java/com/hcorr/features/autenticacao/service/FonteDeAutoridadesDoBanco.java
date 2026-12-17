package com.hcorr.features.autenticacao.service;

import com.hcorr.common.entity.Usuario;
import com.hcorr.common.repository.UsuarioRepository;
import com.hcorr.shared.security.FonteDeAutoridades;
import com.hcorr.shared.security.TrocaDeSenhaPendente;
import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class FonteDeAutoridadesDoBanco implements FonteDeAutoridades {

    private final UsuarioRepository usuarioRepository;

    @Override
    @Transactional(readOnly = true)
    public Optional<List<String>> autoridadesDe(String login) {
        return usuarioRepository.buscarComPermissoes(login)
                .filter(Usuario::isAtivo)
                .map(usuario -> usuario.isTrocarSenha()
                        ? TrocaDeSenhaPendente.autoridades()
                        : AutoridadesDoPerfil.de(usuario.getPerfilAcesso()));
    }
}
