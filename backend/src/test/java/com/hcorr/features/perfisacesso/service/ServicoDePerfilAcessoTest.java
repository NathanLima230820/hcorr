package com.hcorr.features.perfisacesso.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

import com.hcorr.common.entity.Menu;
import com.hcorr.common.entity.PerfilAcesso;
import com.hcorr.common.entity.PerfilAcessoPermissao;
import com.hcorr.common.repository.PerfilAcessoRepository;
import com.hcorr.common.repository.UsuarioRepository;
import com.hcorr.features.perfisacesso.dto.request.PerfilAcessoRequest;
import com.hcorr.features.perfisacesso.dto.request.PermissaoRequest;
import com.hcorr.features.perfisacesso.dto.response.PerfilAcessoEditarResponse;
import com.hcorr.features.perfisacesso.dto.response.PermissaoResponse;
import com.hcorr.shared.exception.RecursoNaoEncontradoException;
import com.hcorr.shared.exception.RegraNegocioException;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class ServicoDePerfilAcessoTest {

    @Mock
    private PerfilAcessoRepository perfilAcessoRepository;

    @InjectMocks
    private ServicoDePerfilAcesso servicoDePerfilAcesso;

    @Mock
    private UsuarioRepository usuarioRepository;

    @Test
    void criarDeveGravarUmaLinhaPorMenuComOsCheckboxesEnviados() {
        given(perfilAcessoRepository.save(any())).willAnswer(invocacao -> invocacao.getArgument(0));

        servicoDePerfilAcesso.criar(new PerfilAcessoRequest(true, "  Vendedor  ",
                List.of(new PermissaoRequest(false, false, true, true, Menu.PLANOS))));

        PerfilAcesso salvo = capturarSalvo();
        assertThat(salvo.getNome()).isEqualTo("Vendedor");
        assertThat(salvo.isAdministrador()).isFalse();
        assertThat(salvo.getPermissoes()).hasSize(Menu.values().length);

        PerfilAcessoPermissao planos = linhaDe(salvo, Menu.PLANOS);
        assertThat(planos.isLeitura()).isTrue();
        assertThat(planos.isInclusao()).isTrue();
        assertThat(planos.isAlteracao()).isFalse();
        assertThat(planos.getPerfilAcesso()).isSameAs(salvo);

        PerfilAcessoPermissao usuarios = linhaDe(salvo, Menu.USUARIOS);
        assertThat(usuarios.isLeitura() || usuarios.isInclusao() || usuarios.isAlteracao() || usuarios.isExclusao())
                .isFalse();
    }

    @Test
    void criarComNomeExistenteDeveSerErroDeNegocio() {
        given(perfilAcessoRepository.contarPorNome("vendedor", null)).willReturn(1L);

        assertThatThrownBy(() -> servicoDePerfilAcesso.criar(new PerfilAcessoRequest(true, "Vendedor", List.of())))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("Já existe perfil de acesso com este nome!");

        verify(perfilAcessoRepository, never()).save(any());
    }

    @Test
    void menuRepetidoDeveSerErroDeNegocio() {
        PermissaoRequest planos = new PermissaoRequest(false, false, false, true, Menu.PLANOS);

        assertThatThrownBy(() -> servicoDePerfilAcesso.criar(
                new PerfilAcessoRequest(true, "Vendedor", List.of(planos, planos))))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("Cada menu pode aparecer uma vez só nas permissões!");
    }

    @Test
    void atualizarDeveTrocarOsCheckboxesDasLinhasExistentes() {
        PerfilAcesso perfil = existente();
        given(perfilAcessoRepository.buscarParaEdicao(5L)).willReturn(Optional.of(perfil));
        given(perfilAcessoRepository.save(any())).willAnswer(invocacao -> invocacao.getArgument(0));

        servicoDePerfilAcesso.atualizar(5L, new PerfilAcessoRequest(false, "Vendedor Sênior",
                List.of(new PermissaoRequest(true, true, false, false, Menu.PLANOS))));

        PerfilAcesso salvo = capturarSalvo();
        assertThat(salvo.getNome()).isEqualTo("Vendedor Sênior");
        assertThat(salvo.isAtivo()).isFalse();
        assertThat(salvo.getPermissoes()).hasSize(Menu.values().length);
        assertThat(linhaDe(salvo, Menu.PLANOS).isLeitura()).isFalse();
        assertThat(linhaDe(salvo, Menu.PLANOS).isAlteracao()).isTrue();
        assertThat(linhaDe(salvo, Menu.PLANOS).isExclusao()).isTrue();
    }

    @Test
    void atualizarOAdministradorDeveSerNaoEncontrado() {
        given(perfilAcessoRepository.buscarParaEdicao(1L)).willReturn(Optional.empty());

        assertThatThrownBy(() -> servicoDePerfilAcesso.atualizar(1L,
                new PerfilAcessoRequest(true, "Administrador", List.of())))
                .isInstanceOf(RecursoNaoEncontradoException.class)
                .hasMessage("Perfil de acesso não encontrado!");
    }

    @Test
    void editarDeveDevolverTodosOsMenusMesmoSemLinha() {
        given(perfilAcessoRepository.buscarParaEdicao(5L)).willReturn(Optional.of(existente()));

        PerfilAcessoEditarResponse resposta = servicoDePerfilAcesso.editar(5L);

        assertThat(resposta.permissoes()).extracting(PermissaoResponse::menu).containsExactly(Menu.values());
        assertThat(resposta.permissoes()).filteredOn(permissao -> permissao.menu() == Menu.PLANOS)
                .extracting(PermissaoResponse::leitura)
                .containsExactly(true);
    }

    @Test
    void excluirPerfilComUsuariosDeveSerErroDeNegocio() {
        given(perfilAcessoRepository.buscarEditavel(5L)).willReturn(Optional.of(existente()));
        given(usuarioRepository.contarPorPerfilAcesso(5L)).willReturn(2L);

        assertThatThrownBy(() -> servicoDePerfilAcesso.excluir(5L))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("Não é possível excluir: o perfil de acesso tem usuários vinculados!");

        verify(perfilAcessoRepository, never()).delete(any());
    }

    @Test
    void excluirOAdministradorDeveSerNaoEncontrado() {
        given(perfilAcessoRepository.buscarEditavel(1L)).willReturn(Optional.empty());

        assertThatThrownBy(() -> servicoDePerfilAcesso.excluir(1L))
                .isInstanceOf(RecursoNaoEncontradoException.class);

        verify(perfilAcessoRepository, never()).delete(any());
    }

    @Test
    void excluirPerfilSemUsuariosDeveApagar() {
        PerfilAcesso perfil = existente();
        given(perfilAcessoRepository.buscarEditavel(5L)).willReturn(Optional.of(perfil));

        servicoDePerfilAcesso.excluir(5L);

        verify(perfilAcessoRepository).delete(perfil);
    }

    private PerfilAcesso capturarSalvo() {
        ArgumentCaptor<PerfilAcesso> capturado = ArgumentCaptor.forClass(PerfilAcesso.class);
        verify(perfilAcessoRepository).save(capturado.capture());
        return capturado.getValue();
    }

    private PerfilAcessoPermissao linhaDe(PerfilAcesso perfil, Menu menu) {
        return perfil.getPermissoes().stream()
                .filter(permissao -> permissao.getMenu() == menu)
                .findFirst()
                .orElseThrow();
    }

    private PerfilAcesso existente() {
        PerfilAcesso perfil = PerfilAcesso.builder().administrador(false).ativo(true).id(5L).nome("Vendedor").build();
        perfil.getPermissoes().add(PerfilAcessoPermissao.builder()
                .leitura(true)
                .menu(Menu.PLANOS)
                .perfilAcesso(perfil)
                .build());
        return perfil;
    }
}
