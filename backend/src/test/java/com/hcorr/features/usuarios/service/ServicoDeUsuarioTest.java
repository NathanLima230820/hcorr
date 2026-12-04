package com.hcorr.features.usuarios.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

import com.hcorr.common.entity.Usuario;
import com.hcorr.common.repository.UsuarioRepository;
import com.hcorr.features.usuarios.dto.request.UsuarioRequest;
import com.hcorr.shared.exception.RecursoNaoEncontradoException;
import com.hcorr.shared.exception.RegraNegocioException;
import com.hcorr.shared.security.UsuarioAutenticado;
import java.util.Optional;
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

    @Mock
    private PasswordEncoder codificadorDeSenha;

    @InjectMocks
    private ServicoDeUsuario servicoDeUsuario;

    @Mock
    private UsuarioAutenticado usuarioAutenticado;

    @Mock
    private UsuarioRepository usuarioRepository;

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
    void criarDeveGravarSenhaComHashENuncaEmTextoPuro() {
        given(codificadorDeSenha.encode("segredo")).willReturn("$2a$10$hash");
        given(usuarioRepository.save(any())).willAnswer(invocacao -> invocacao.getArgument(0));

        servicoDeUsuario.criar(requisicao("segredo", "nathan", true));

        ArgumentCaptor<Usuario> capturado = ArgumentCaptor.forClass(Usuario.class);
        verify(usuarioRepository).save(capturado.capture());
        assertThat(capturado.getValue().getSenha()).isEqualTo("$2a$10$hash");
        assertThat(capturado.getValue().getSenha()).isNotEqualTo("segredo");
    }

    @Test
    void criarDeveLimparPontuacaoDoCpf() {
        given(usuarioRepository.save(any())).willAnswer(invocacao -> invocacao.getArgument(0));

        servicoDeUsuario.criar(new UsuarioRequest(true, "529.982.247-25", "nathan", "Nathan", "segredo"));

        ArgumentCaptor<Usuario> capturado = ArgumentCaptor.forClass(Usuario.class);
        verify(usuarioRepository).save(capturado.capture());
        assertThat(capturado.getValue().getCpf()).isEqualTo("52998224725");
    }

    @Test
    void cpfEmBrancoDeveSerGravadoComoNulo() {
        given(usuarioRepository.save(any())).willAnswer(invocacao -> invocacao.getArgument(0));

        servicoDeUsuario.criar(new UsuarioRequest(true, "  ", "nathan", "Nathan", "segredo"));

        ArgumentCaptor<Usuario> capturado = ArgumentCaptor.forClass(Usuario.class);
        verify(usuarioRepository).save(capturado.capture());
        assertThat(capturado.getValue().getCpf()).isNull();
    }

    @Test
    void atualizarSemSenhaDeveManterAHashAtual() {
        given(usuarioRepository.findById(7L)).willReturn(Optional.of(existente()));
        given(usuarioRepository.save(any())).willAnswer(invocacao -> invocacao.getArgument(0));

        servicoDeUsuario.atualizar(7L, requisicao(null, "nathan", true));

        ArgumentCaptor<Usuario> capturado = ArgumentCaptor.forClass(Usuario.class);
        verify(usuarioRepository).save(capturado.capture());
        assertThat(capturado.getValue().getSenha()).isEqualTo("hash-antiga");
        verify(codificadorDeSenha, never()).encode(any());
    }

    @Test
    void atualizarComSenhaDeveTrocarAHash() {
        given(usuarioRepository.findById(7L)).willReturn(Optional.of(existente()));
        given(codificadorDeSenha.encode("nova-senha")).willReturn("hash-nova");
        given(usuarioRepository.save(any())).willAnswer(invocacao -> invocacao.getArgument(0));

        servicoDeUsuario.atualizar(7L, requisicao("nova-senha", "nathan", true));

        ArgumentCaptor<Usuario> capturado = ArgumentCaptor.forClass(Usuario.class);
        verify(usuarioRepository).save(capturado.capture());
        assertThat(capturado.getValue().getSenha()).isEqualTo("hash-nova");
    }

    @Test
    void atualizarIdInexistenteDeveSerRecursoNaoEncontrado() {
        given(usuarioRepository.findById(99L)).willReturn(Optional.empty());

        assertThatThrownBy(() -> servicoDeUsuario.atualizar(99L, requisicao("segredo", "nathan", true)))
                .isInstanceOf(RecursoNaoEncontradoException.class)
                .hasMessage("Usuário não encontrado!");
    }

    @Test
    void inativarOUnicoAtivoDeveSerErroDeNegocio() {
        given(usuarioRepository.findById(7L)).willReturn(Optional.of(existente()));
        given(usuarioRepository.contarAtivos(7L)).willReturn(0L);

        assertThatThrownBy(() -> servicoDeUsuario.atualizar(7L, requisicao(null, "nathan", false)))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("Não é possível excluir o único usuário ativo!");
    }

    @Test
    void excluirOProprioUsuarioDeveSerErroDeNegocio() {
        given(usuarioRepository.findById(7L)).willReturn(Optional.of(existente()));
        given(usuarioAutenticado.login()).willReturn(Optional.of("nathan"));

        assertThatThrownBy(() -> servicoDeUsuario.excluir(7L))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("Você não pode excluir o seu próprio usuário!");

        verify(usuarioRepository, never()).delete(any());
    }

    @Test
    void excluirOUltimoAtivoDeveSerErroDeNegocio() {
        given(usuarioRepository.findById(7L)).willReturn(Optional.of(existente()));
        given(usuarioAutenticado.login()).willReturn(Optional.of("admin"));
        given(usuarioRepository.contarAtivos(7L)).willReturn(0L);

        assertThatThrownBy(() -> servicoDeUsuario.excluir(7L))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("Não é possível excluir o único usuário ativo!");
    }

    @Test
    void excluirOutroUsuarioDeveApagarDoBanco() {
        Usuario usuario = existente();
        given(usuarioRepository.findById(7L)).willReturn(Optional.of(usuario));
        given(usuarioAutenticado.login()).willReturn(Optional.of("admin"));
        given(usuarioRepository.contarAtivos(7L)).willReturn(1L);

        servicoDeUsuario.excluir(7L);

        verify(usuarioRepository).delete(usuario);
    }

    private UsuarioRequest requisicao(String senha, String login, boolean ativo) {
        return new UsuarioRequest(ativo, "52998224725", login, "Nathan Lima", senha);
    }

    private Usuario existente() {
        return Usuario.builder()
                .ativo(true)
                .cpf("52998224725")
                .id(7L)
                .login("nathan")
                .nome("Nathan Lima")
                .senha("hash-antiga")
                .build();
    }
}
