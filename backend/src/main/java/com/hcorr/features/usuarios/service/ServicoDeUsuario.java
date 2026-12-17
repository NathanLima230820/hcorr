package com.hcorr.features.usuarios.service;

import com.hcorr.common.entity.ParametroGeral;
import com.hcorr.common.entity.PerfilAcesso;
import com.hcorr.common.entity.Usuario;
import com.hcorr.common.repository.ParametroGeralRepository;
import com.hcorr.common.repository.PerfilAcessoRepository;
import com.hcorr.common.repository.UsuarioRepository;
import com.hcorr.features.usuarios.dto.request.UsuarioRequest;
import com.hcorr.features.usuarios.dto.response.UsuarioEditarResponse;
import com.hcorr.features.usuarios.dto.response.UsuarioListarResponse;
import com.hcorr.features.usuarios.dto.response.UsuarioResponse;
import com.hcorr.features.usuarios.filter.UsuarioFilter;
import com.hcorr.shared.dto.PaginaResponse;
import com.hcorr.shared.exception.RecursoNaoEncontradoException;
import com.hcorr.shared.exception.RegraNegocioException;
import com.hcorr.shared.security.UsuarioAutenticado;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ServicoDeUsuario {

    private static final String ADMINISTRADOR_SEM_EXCLUSAO = "O usuário administrador não pode ser excluído!";
    private static final String ADMINISTRADOR_SEM_INATIVACAO = "O usuário administrador não pode ser inativado!";
    private static final String CPF_EM_USO = "Já existe usuário com este CPF!";
    private static final String LOGIN_EM_USO = "Já existe usuário com este login!";
    private static final String NAO_ENCONTRADO = "Usuário não encontrado!";
    private static final String PERFIL_INATIVO = "O perfil de acesso selecionado está inativo!";
    private static final String PERFIL_INVALIDO = "Selecione um perfil de acesso válido!";
    private static final String PERFIL_OBRIGATORIO = "Selecione o perfil de acesso!";
    private static final String SENHA_OBRIGATORIA = "Informe a senha do novo usuário!";
    private static final String SEM_OUTRO_ATIVO = "Não é possível excluir o único usuário ativo!";
    private static final String SEM_PROPRIA_EXCLUSAO = "Você não pode excluir o seu próprio usuário!";
    private static final String SEM_SENHA_PADRAO = "Cadastre a senha padrão em Parâmetros gerais!";
    private static final String SO_VENDEDOR_REDEFINE = "Só o usuário de vendedor volta para a senha padrão!";
    private static final String USUARIO_DE_VENDEDOR =
            "Este usuário é de um vendedor: altere pela tela de vendedores!";

    private final PasswordEncoder codificadorDeSenha;
    private final ParametroGeralRepository parametroGeralRepository;
    private final PerfilAcessoRepository perfilAcessoRepository;
    private final UsuarioAutenticado usuarioAutenticado;
    private final UsuarioRepository usuarioRepository;

    @Transactional(readOnly = true)
    public PaginaResponse<UsuarioListarResponse> listar(UsuarioFilter filtro, Pageable pagina) {
        return PaginaResponse.de(
                usuarioRepository.listar(filtro.apenasAtivos(), termoDe(filtro), pagina),
                UsuarioListarResponse::from);
    }

    @Transactional(readOnly = true)
    public UsuarioEditarResponse editar(Long id) {
        return UsuarioEditarResponse.from(usuarioRepository.buscarParaEdicao(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException(NAO_ENCONTRADO)));
    }

    @Transactional
    public UsuarioResponse criar(UsuarioRequest requisicao) {
        if (requisicao.senha() == null || requisicao.senha().isBlank()) {
            throw new RegraNegocioException(SENHA_OBRIGATORIA);
        }

        String cpf = cpfDe(requisicao);
        validarLogin(requisicao.login(), null);
        validarCpf(cpf, null);
        PerfilAcesso perfilAcesso = perfilDe(requisicao);

        Usuario usuario = Usuario.builder()
                .ativo(requisicao.ativo())
                .cpf(cpf)
                .login(requisicao.login().trim())
                .nome(requisicao.nome().trim())
                .perfilAcesso(perfilAcesso)
                .senha(codificadorDeSenha.encode(requisicao.senha()))
                .trocarSenha(true)
                .build();

        return UsuarioResponse.from(usuarioRepository.save(usuario));
    }

    @Transactional
    public UsuarioResponse atualizar(Long id, UsuarioRequest requisicao) {
        Usuario usuario = buscar(id);
        barrarVendedor(usuario);
        String cpf = cpfDe(requisicao);

        validarLogin(requisicao.login(), id);
        validarCpf(cpf, id);

        boolean administrador = usuario.getPerfilAcesso().isAdministrador();
        if (administrador && !requisicao.ativo()) {
            throw new RegraNegocioException(ADMINISTRADOR_SEM_INATIVACAO);
        }

        if (!requisicao.ativo() && usuarioRepository.contarAtivos(id) == 0) {
            throw new RegraNegocioException(SEM_OUTRO_ATIVO);
        }

        if (!administrador && !usuario.getPerfilAcesso().getId().equals(requisicao.perfilAcessoId())) {
            usuario.setPerfilAcesso(perfilDe(requisicao));
        }

        usuario.setAtivo(requisicao.ativo());
        usuario.setCpf(cpf);
        usuario.setLogin(requisicao.login().trim());
        usuario.setNome(requisicao.nome().trim());

        if (requisicao.senha() != null && !requisicao.senha().isBlank()) {
            usuario.setSenha(codificadorDeSenha.encode(requisicao.senha()));
            usuario.setTrocarSenha(true);
        }

        return UsuarioResponse.from(usuarioRepository.save(usuario));
    }

    @Transactional
    public void redefinirSenha(Long id) {
        Usuario usuario = buscar(id);
        if (!usuario.getPerfilAcesso().isVendedor()) {
            throw new RegraNegocioException(SO_VENDEDOR_REDEFINE);
        }

        String senhaPadrao = parametroGeralRepository.buscar()
                .map(ParametroGeral::getSenhaPadraoVendedor)
                .orElseThrow(() -> new RegraNegocioException(SEM_SENHA_PADRAO));

        usuario.setSenha(senhaPadrao);
        usuario.setTrocarSenha(true);
        usuarioRepository.save(usuario);
    }

    @Transactional
    public void excluir(Long id) {
        Usuario usuario = buscar(id);
        barrarVendedor(usuario);

        if (usuario.getPerfilAcesso().isAdministrador()) {
            throw new RegraNegocioException(ADMINISTRADOR_SEM_EXCLUSAO);
        }

        if (usuarioAutenticado.login().filter(login -> login.equals(usuario.getLogin())).isPresent()) {
            throw new RegraNegocioException(SEM_PROPRIA_EXCLUSAO);
        }

        if (usuario.isAtivo() && usuarioRepository.contarAtivos(id) == 0) {
            throw new RegraNegocioException(SEM_OUTRO_ATIVO);
        }

        usuarioRepository.delete(usuario);
    }

    private Usuario buscar(Long id) {
        return usuarioRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException(NAO_ENCONTRADO));
    }

    private void barrarVendedor(Usuario usuario) {
        if (usuario.getPerfilAcesso().isVendedor()) {
            throw new RegraNegocioException(USUARIO_DE_VENDEDOR);
        }
    }

    private PerfilAcesso perfilDe(UsuarioRequest requisicao) {
        if (requisicao.perfilAcessoId() == null) {
            throw new RegraNegocioException(PERFIL_OBRIGATORIO);
        }

        PerfilAcesso perfilAcesso = perfilAcessoRepository.buscarEditavel(requisicao.perfilAcessoId())
                .orElseThrow(() -> new RegraNegocioException(PERFIL_INVALIDO));

        if (!perfilAcesso.isAtivo()) {
            throw new RegraNegocioException(PERFIL_INATIVO);
        }
        return perfilAcesso;
    }

    private void validarLogin(String login, Long id) {
        if (usuarioRepository.contarPorLogin(login.trim(), id) > 0) {
            throw new RegraNegocioException(LOGIN_EM_USO);
        }
    }

    private void validarCpf(String cpf, Long id) {
        if (cpf != null && usuarioRepository.contarPorCpf(cpf, id) > 0) {
            throw new RegraNegocioException(CPF_EM_USO);
        }
    }

    private String cpfDe(UsuarioRequest requisicao) {
        if (requisicao.cpf() == null || requisicao.cpf().isBlank()) {
            return null;
        }
        return requisicao.cpf().replaceAll("\\D", "");
    }

    private String termoDe(UsuarioFilter filtro) {
        if (filtro.termo() == null || filtro.termo().isBlank()) {
            return null;
        }
        return filtro.termo().trim().toLowerCase();
    }
}
