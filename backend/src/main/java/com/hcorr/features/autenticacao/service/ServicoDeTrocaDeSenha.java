package com.hcorr.features.autenticacao.service;

import com.hcorr.common.entity.ParametroGeral;
import com.hcorr.common.entity.Usuario;
import com.hcorr.common.repository.ParametroGeralRepository;
import com.hcorr.common.repository.UsuarioRepository;
import com.hcorr.features.autenticacao.dto.request.TrocaDeSenhaRequest;
import com.hcorr.shared.exception.CredencialInvalidaException;
import com.hcorr.shared.exception.RegraNegocioException;
import com.hcorr.shared.security.UsuarioAutenticado;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ServicoDeTrocaDeSenha {

    private static final String IGUAL_A_ATUAL = "A nova senha deve ser diferente da atual!";
    private static final String IGUAL_A_PADRAO = "A nova senha não pode ser a senha padrão!";
    private static final String SEM_SESSAO = "Sessão expirada. Entre novamente!";
    private static final String SENHA_ATUAL_ERRADA = "A senha atual não confere!";

    private final PasswordEncoder codificadorDeSenha;
    private final ParametroGeralRepository parametroGeralRepository;
    private final UsuarioAutenticado usuarioAutenticado;
    private final UsuarioRepository usuarioRepository;

    @Transactional
    public void trocar(TrocaDeSenhaRequest requisicao) {
        Usuario usuario = usuarioAutenticado.login()
                .flatMap(usuarioRepository::buscarPorLogin)
                .orElseThrow(() -> new CredencialInvalidaException(SEM_SESSAO));

        if (!codificadorDeSenha.matches(requisicao.senhaAtual(), usuario.getSenha())) {
            throw new RegraNegocioException(SENHA_ATUAL_ERRADA);
        }

        if (codificadorDeSenha.matches(requisicao.novaSenha(), usuario.getSenha())) {
            throw new RegraNegocioException(IGUAL_A_ATUAL);
        }

        String senhaPadrao = parametroGeralRepository.buscar()
                .map(ParametroGeral::getSenhaPadraoVendedor)
                .orElse(null);
        if (senhaPadrao != null && codificadorDeSenha.matches(requisicao.novaSenha(), senhaPadrao)) {
            throw new RegraNegocioException(IGUAL_A_PADRAO);
        }

        usuario.setSenha(codificadorDeSenha.encode(requisicao.novaSenha()));
        usuario.setTrocarSenha(false);
        usuarioRepository.save(usuario);
    }
}
