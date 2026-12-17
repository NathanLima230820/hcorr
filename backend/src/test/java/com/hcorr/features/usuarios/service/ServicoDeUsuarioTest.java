package com.hcorr.features.usuarios.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

import com.hcorr.common.entity.ParametroGeral;
import com.hcorr.common.entity.PerfilAcesso;
import com.hcorr.common.entity.Usuario;
import com.hcorr.common.repository.ParametroGeralRepository;
import com.hcorr.common.repository.PerfilAcessoRepository;
import com.hcorr.common.repository.UsuarioRepository;
import com.hcorr.features.usuarios.dto.request.UsuarioRequest;
import com.hcorr.shared.exception.RecursoNaoEncontradoException;
import com.hcorr.shared.exception.RegraNegocioException;
import com.hcorr.shared.security.UsuarioAutenticado;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.security.crypto.password.PasswordEncoder;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class ServicoDeUsuarioTest {

    private static final PerfilAcesso ADMINISTRADOR =
            PerfilAcesso.builder().administrador(true).ativo(true).id(1L).nome("Administrador").build();

    private static final PerfilAcesso VENDEDOR =
            PerfilAcesso.builder().administrador(false).ativo(true).id(3L).nome("Vendedor").build();

    private static final PerfilAcesso DO_VENDEDOR =
            PerfilAcesso.builder().ativo(true).id(9L).nome("Vendedor (site)").vendedor(true).build();

    @Mock
    private PasswordEncoder codificadorDeSenha;

    @Mock
    private ParametroGeralRepository parametroGeralRepository;

    @Mock
    private PerfilAcessoRepository perfilAcessoRepository;

    @InjectMocks
    private ServicoDeUsuario servicoDeUsuario;

    @Mock
    private UsuarioAutenticado usuarioAutenticado;

    @Mock
    private UsuarioRepository usuarioRepository;

    @BeforeEach
    void prepararPerfis() {
        given(perfilAcessoRepository.buscarEditavel(3L)).willReturn(Optional.of(VENDEDOR));
        given(perfilAcessoRepository.buscarEditavel(1L)).willReturn(Optional.empty());
        given(usuarioRepository.contarAtivos(any())).willReturn(1L);
    }

    @Test
    void criarSemSenhaDeveSerErroDeNegocio() {
        assertThatThrownBy(() -> servicoDeUsuario.criar(requisicao(null, "nathan", true)))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("Informe a senha do novo usuário!");

        verify(usuarioRepository, never()).save(any());
    }

    @Test
    void criarComLoginExistenteDeveSerErroDeNegocio() {
        given(usuarioRepository.contarPorLogin("nathan", null)).willReturn(1L);

        assertThatThrownBy(() -> servicoDeUsuario.criar(requisicao("segredo", "nathan", true)))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("Já existe usuário com este login!");
    }

    @Test
    void criarComCpfExistenteDeveSerErroDeNegocio() {
        given(usuarioRepository.contarPorCpf("52998224725", null)).willReturn(1L);

        assertThatThrownBy(() -> servicoDeUsuario.criar(requisicao("segredo", "nathan", true)))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("Já existe usuário com este CPF!");
    }

    @Test
    void criarSemPerfilDeveSerErroDeNegocio() {
        assertThatThrownBy(() -> servicoDeUsuario.criar(requisicaoComPerfil(null)))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("Selecione o perfil de acesso!");

        verify(usuarioRepository, never()).save(any());
    }

    @Test
    void criarNoPerfilAdministradorDeveSerErroDeNegocio() {
        assertThatThrownBy(() -> servicoDeUsuario.criar(requisicaoComPerfil(1L)))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("Selecione um perfil de acesso válido!");

        verify(usuarioRepository, never()).save(any());
    }

    @Test
    void criarComPerfilInativoDeveSerErroDeNegocio() {
        given(perfilAcessoRepository.buscarEditavel(4L)).willReturn(Optional.of(
                PerfilAcesso.builder().administrador(false).ativo(false).id(4L).nome("Antigo").build()));

        assertThatThrownBy(() -> servicoDeUsuario.criar(requisicaoComPerfil(4L)))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("O perfil de acesso selecionado está inativo!");
    }

    @Test
    void criarDeveGravarComOPerfilESenhaComHash() {
        given(codificadorDeSenha.encode("segredo")).willReturn("$2a$10$hash");
        given(usuarioRepository.save(any())).willAnswer(invocacao -> invocacao.getArgument(0));

        servicoDeUsuario.criar(requisicao("segredo", "nathan", true));

        Usuario salvo = capturarSalvo();
        assertThat(salvo.getSenha()).isEqualTo("$2a$10$hash");
        assertThat(salvo.getPerfilAcesso()).isSameAs(VENDEDOR);
        assertThat(salvo.isTrocarSenha()).isTrue();
    }

    @Test
    void criarDeveLimparPontuacaoDoCpf() {
        given(usuarioRepository.save(any())).willAnswer(invocacao -> invocacao.getArgument(0));

        servicoDeUsuario.criar(new UsuarioRequest(true, "529.982.247-25", "nathan", "Nathan", 3L, "segredo"));

        assertThat(capturarSalvo().getCpf()).isEqualTo("52998224725");
    }

    @Test
    void cpfEmBrancoDeveSerGravadoComoNulo() {
        given(usuarioRepository.save(any())).willAnswer(invocacao -> invocacao.getArgument(0));

        servicoDeUsuario.criar(new UsuarioRequest(true, "  ", "nathan", "Nathan", 3L, "segredo"));

        assertThat(capturarSalvo().getCpf()).isNull();
    }

    @Test
    void atualizarSemSenhaDeveManterAHashAtual() {
        given(usuarioRepository.findById(7L)).willReturn(Optional.of(existente(VENDEDOR)));
        given(usuarioRepository.save(any())).willAnswer(invocacao -> invocacao.getArgument(0));

        servicoDeUsuario.atualizar(7L, requisicao(null, "nathan", true));

        assertThat(capturarSalvo().getSenha()).isEqualTo("hash-antiga");
        assertThat(capturarSalvo().isTrocarSenha()).isFalse();
        verify(codificadorDeSenha, never()).encode(any());
    }

    @Test
    void atualizarComSenhaDeveTrocarAHash() {
        given(usuarioRepository.findById(7L)).willReturn(Optional.of(existente(VENDEDOR)));
        given(codificadorDeSenha.encode("nova-senha")).willReturn("hash-nova");
        given(usuarioRepository.save(any())).willAnswer(invocacao -> invocacao.getArgument(0));

        servicoDeUsuario.atualizar(7L, requisicao("nova-senha", "nathan", true));

        assertThat(capturarSalvo().getSenha()).isEqualTo("hash-nova");
        assertThat(capturarSalvo().isTrocarSenha()).isTrue();
    }

    @Test
    void atualizarIdInexistenteDeveSerRecursoNaoEncontrado() {
        given(usuarioRepository.findById(99L)).willReturn(Optional.empty());

        assertThatThrownBy(() -> servicoDeUsuario.atualizar(99L, requisicao("segredo", "nathan", true)))
                .isInstanceOf(RecursoNaoEncontradoException.class)
                .hasMessage("Usuário não encontrado!");
    }

    @Test
    void atualizarMantendoPerfilQueFicouInativoDevePassar() {
        PerfilAcesso inativo = PerfilAcesso.builder().administrador(false).ativo(false).id(4L).nome("Antigo").build();
        given(usuarioRepository.findById(7L)).willReturn(Optional.of(existente(inativo)));
        given(usuarioRepository.save(any())).willAnswer(invocacao -> invocacao.getArgument(0));

        servicoDeUsuario.atualizar(7L, requisicaoComPerfil(4L));

        assertThat(capturarSalvo().getPerfilAcesso()).isSameAs(inativo);
    }

    @Test
    void atualizarAdministradorDeveManterOPerfilEIgnorarOEnviado() {
        given(usuarioRepository.findById(7L)).willReturn(Optional.of(existente(ADMINISTRADOR)));
        given(usuarioRepository.save(any())).willAnswer(invocacao -> invocacao.getArgument(0));

        servicoDeUsuario.atualizar(7L, requisicaoComPerfil(null));

        assertThat(capturarSalvo().getPerfilAcesso()).isSameAs(ADMINISTRADOR);
    }

    @Test
    void trocarParaOPerfilAdministradorDeveSerErroDeNegocio() {
        given(usuarioRepository.findById(7L)).willReturn(Optional.of(existente(VENDEDOR)));

        assertThatThrownBy(() -> servicoDeUsuario.atualizar(7L, requisicaoComPerfil(1L)))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("Selecione um perfil de acesso válido!");
    }

    @Test
    void inativarOAdministradorDeveSerErroDeNegocio() {
        given(usuarioRepository.findById(7L)).willReturn(Optional.of(existente(ADMINISTRADOR)));

        assertThatThrownBy(() -> servicoDeUsuario.atualizar(7L, requisicao(null, "nathan", false)))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("O usuário administrador não pode ser inativado!");

        verify(usuarioRepository, never()).save(any());
    }

    @Test
    void inativarOUnicoAtivoDeveSerErroDeNegocio() {
        given(usuarioRepository.findById(7L)).willReturn(Optional.of(existente(VENDEDOR)));
        given(usuarioRepository.contarAtivos(7L)).willReturn(0L);

        assertThatThrownBy(() -> servicoDeUsuario.atualizar(7L, requisicao(null, "nathan", false)))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("Não é possível excluir o único usuário ativo!");
    }

    @Test
    void excluirOAdministradorDeveSerErroDeNegocio() {
        given(usuarioRepository.findById(7L)).willReturn(Optional.of(existente(ADMINISTRADOR)));
        given(usuarioAutenticado.login()).willReturn(Optional.of("outro"));

        assertThatThrownBy(() -> servicoDeUsuario.excluir(7L))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("O usuário administrador não pode ser excluído!");

        verify(usuarioRepository, never()).delete(any());
    }

    @Test
    void excluirOProprioUsuarioDeveSerErroDeNegocio() {
        given(usuarioRepository.findById(7L)).willReturn(Optional.of(existente(VENDEDOR)));
        given(usuarioAutenticado.login()).willReturn(Optional.of("nathan"));

        assertThatThrownBy(() -> servicoDeUsuario.excluir(7L))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("Você não pode excluir o seu próprio usuário!");

        verify(usuarioRepository, never()).delete(any());
    }

    @Test
    void excluirOUltimoAtivoDeveSerErroDeNegocio() {
        given(usuarioRepository.findById(7L)).willReturn(Optional.of(existente(VENDEDOR)));
        given(usuarioAutenticado.login()).willReturn(Optional.of("admin"));
        given(usuarioRepository.contarAtivos(7L)).willReturn(0L);

        assertThatThrownBy(() -> servicoDeUsuario.excluir(7L))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("Não é possível excluir o único usuário ativo!");
    }

    @Test
    void excluirOutroUsuarioDeveApagarDoBanco() {
        Usuario usuario = existente(VENDEDOR);
        given(usuarioRepository.findById(7L)).willReturn(Optional.of(usuario));
        given(usuarioAutenticado.login()).willReturn(Optional.of("admin"));

        servicoDeUsuario.excluir(7L);

        verify(usuarioRepository).delete(usuario);
    }

    @Test
    void alterarOuExcluirUsuarioDeVendedorDeveMandarParaATelaDeVendedores() {
        given(usuarioRepository.findById(7L)).willReturn(Optional.of(existente(DO_VENDEDOR)));
        given(usuarioAutenticado.login()).willReturn(Optional.of("admin"));

        assertThatThrownBy(() -> servicoDeUsuario.atualizar(7L, requisicao(null, "nathan", false)))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("Este usuário é de um vendedor: altere pela tela de vendedores!");
        assertThatThrownBy(() -> servicoDeUsuario.excluir(7L))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("Este usuário é de um vendedor: altere pela tela de vendedores!");

        verify(usuarioRepository, never()).save(any());
        verify(usuarioRepository, never()).delete(any());
    }

    @Test
    void redefinirSenhaDoVendedorDeveVoltarParaAPadraoEPedirTroca() {
        Usuario usuario = existente(DO_VENDEDOR);
        given(usuarioRepository.findById(7L)).willReturn(Optional.of(usuario));
        given(parametroGeralRepository.buscar())
                .willReturn(Optional.of(ParametroGeral.builder().senhaPadraoVendedor("hash-padrao").build()));

        servicoDeUsuario.redefinirSenha(7L);

        assertThat(usuario.getSenha()).isEqualTo("hash-padrao");
        assertThat(usuario.isTrocarSenha()).isTrue();
        verify(usuarioRepository).save(usuario);
    }

    @Test
    void redefinirSenhaSemSenhaPadraoDeveSerErroDeNegocio() {
        given(usuarioRepository.findById(7L)).willReturn(Optional.of(existente(DO_VENDEDOR)));
        given(parametroGeralRepository.buscar()).willReturn(Optional.of(ParametroGeral.builder().build()));

        assertThatThrownBy(() -> servicoDeUsuario.redefinirSenha(7L))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("Cadastre a senha padrão em Parâmetros gerais!");
    }

    @Test
    void redefinirSenhaDeUsuarioDoSistemaDeveSerErroDeNegocio() {
        given(usuarioRepository.findById(7L)).willReturn(Optional.of(existente(VENDEDOR)));

        assertThatThrownBy(() -> servicoDeUsuario.redefinirSenha(7L))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("Só o usuário de vendedor volta para a senha padrão!");
    }

    private Usuario capturarSalvo() {
        ArgumentCaptor<Usuario> capturado = ArgumentCaptor.forClass(Usuario.class);
        verify(usuarioRepository).save(capturado.capture());
        return capturado.getValue();
    }

    private UsuarioRequest requisicao(String senha, String login, boolean ativo) {
        return new UsuarioRequest(ativo, "52998224725", login, "Nathan Lima", 3L, senha);
    }

    private UsuarioRequest requisicaoComPerfil(Long perfilAcessoId) {
        return new UsuarioRequest(true, "52998224725", "nathan", "Nathan Lima", perfilAcessoId, "segredo");
    }

    private Usuario existente(PerfilAcesso perfil) {
        return Usuario.builder()
                .ativo(true)
                .cpf("52998224725")
                .id(7L)
                .login("nathan")
                .nome("Nathan Lima")
                .perfilAcesso(perfil)
                .senha("hash-antiga")
                .build();
    }
}
