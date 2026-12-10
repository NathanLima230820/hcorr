package com.hcorr.common.repository;

import static org.assertj.core.api.Assertions.assertThat;

import com.hcorr.common.entity.PerfilAcesso;
import com.hcorr.common.entity.Usuario;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.test.context.ActiveProfiles;

@DataJpaTest
@ActiveProfiles("test")
class UsuarioRepositoryTest {

    @Autowired
    private PerfilAcessoRepository perfilAcessoRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    private PerfilAcesso administrador;

    @BeforeEach
    void prepararUsuarios() {
        administrador = perfilAcessoRepository.buscarAdministrador().orElseThrow();
        usuarioRepository.save(usuario("admin", "Administrador", "11144477735", true));
        usuarioRepository.save(usuario("nathan", "Nathan Lima", "52998224725", true));
        usuarioRepository.save(usuario("antiga", "Maria Antiga", null, false));
    }

    @Test
    void deveEncontrarUsuarioPeloLogin() {
        assertThat(usuarioRepository.buscarPorLogin("admin"))
                .isPresent()
                .get()
                .extracting(Usuario::getNome)
                .isEqualTo("Administrador");
    }

    @Test
    void naoDeveEncontrarLoginInexistente() {
        assertThat(usuarioRepository.buscarPorLogin("fantasma")).isEmpty();
    }

    @Test
    void listagemSemFiltroDeveTrazerTodosOrdenadosPorNome() {
        Page<Usuario> pagina = usuarioRepository.listar(false, null, PageRequest.of(0, 100));

        assertThat(pagina.getTotalElements()).isEqualTo(3);
        assertThat(pagina.getContent()).extracting(Usuario::getNome)
                .containsExactly("Administrador", "Maria Antiga", "Nathan Lima");
    }

    @Test
    void apenasAtivosDeveEsconderOsInativos() {
        Page<Usuario> pagina = usuarioRepository.listar(true, null, PageRequest.of(0, 100));

        assertThat(pagina.getContent()).extracting(Usuario::getLogin)
                .containsExactly("admin", "nathan");
    }

    @Test
    void termoDeveBuscarPorParteDoNome() {
        Page<Usuario> pagina = usuarioRepository.listar(false, "nathan", PageRequest.of(0, 100));

        assertThat(pagina.getContent()).extracting(Usuario::getLogin).containsExactly("nathan");
    }

    @Test
    void termoDeveBuscarPorParteDoLogin() {
        Page<Usuario> pagina = usuarioRepository.listar(false, "adm", PageRequest.of(0, 100));

        assertThat(pagina.getContent()).extracting(Usuario::getLogin).containsExactly("admin");
    }

    @Test
    void termoDeveBuscarPorParteDoCpf() {
        Page<Usuario> pagina = usuarioRepository.listar(false, "5299822", PageRequest.of(0, 100));

        assertThat(pagina.getContent()).extracting(Usuario::getLogin).containsExactly("nathan");
    }

    @Test
    void listagemDevePaginar() {
        Page<Usuario> primeira = usuarioRepository.listar(false, null, PageRequest.of(0, 2));

        assertThat(primeira.getContent()).hasSize(2);
        assertThat(primeira.getTotalElements()).isEqualTo(3);
        assertThat(primeira.isLast()).isFalse();

        Page<Usuario> segunda = usuarioRepository.listar(false, null, PageRequest.of(1, 2));

        assertThat(segunda.getContent()).hasSize(1);
        assertThat(segunda.isLast()).isTrue();
    }

    @Test
    void deveContarLoginIgnorandoOProprioId() {
        Long id = usuarioRepository.buscarPorLogin("admin").orElseThrow().getId();

        assertThat(usuarioRepository.contarPorLogin("admin", null)).isEqualTo(1);
        assertThat(usuarioRepository.contarPorLogin("admin", id)).isZero();
    }

    @Test
    void deveContarAtivosIgnorandoOProprioId() {
        Long id = usuarioRepository.buscarPorLogin("admin").orElseThrow().getId();

        assertThat(usuarioRepository.contarAtivos(null)).isEqualTo(2);
        assertThat(usuarioRepository.contarAtivos(id)).isEqualTo(1);
    }

    private Usuario usuario(String login, String nome, String cpf, boolean ativo) {
        return Usuario.builder()
                .ativo(ativo)
                .cpf(cpf)
                .login(login)
                .nome(nome)
                .perfilAcesso(administrador)
                .senha("hash-qualquer")
                .build();
    }

    @Test
    void migrationDeveCriarOPerfilAdministradorAtivo() {
        assertThat(administrador.getNome()).isEqualTo("Administrador");
        assertThat(administrador.isAtivo()).isTrue();
        assertThat(administrador.isAdministrador()).isTrue();
    }

    @Test
    void buscarComPermissoesDeveTrazerOPerfilJunto() {
        Usuario usuario = usuarioRepository.buscarComPermissoes("nathan").orElseThrow();

        assertThat(usuario.getPerfilAcesso().isAdministrador()).isTrue();
    }

    @Test
    void deveContarUsuariosDoPerfil() {
        assertThat(usuarioRepository.contarPorPerfilAcesso(administrador.getId())).isEqualTo(3);
    }
}
