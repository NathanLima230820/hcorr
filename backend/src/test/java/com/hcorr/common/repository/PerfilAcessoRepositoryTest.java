package com.hcorr.common.repository;

import static org.assertj.core.api.Assertions.assertThat;

import com.hcorr.common.entity.Menu;
import com.hcorr.common.entity.PerfilAcesso;
import com.hcorr.common.entity.PerfilAcessoPermissao;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.test.context.ActiveProfiles;

@DataJpaTest
@ActiveProfiles("test")
class PerfilAcessoRepositoryTest {

    @Autowired
    private PerfilAcessoRepository perfilAcessoRepository;

    private PerfilAcesso vendedor;

    @BeforeEach
    void prepararPerfis() {
        vendedor = perfilAcessoRepository.save(perfil("Vendedor", true));
        perfilAcessoRepository.save(perfil("Atendente", true));
        perfilAcessoRepository.save(perfil("Antigo", false));
    }

    @Test
    void listagemNaoDeveMostrarOAdministrador() {
        Page<PerfilAcesso> pagina = perfilAcessoRepository.listar(false, null, PageRequest.of(0, 100));

        assertThat(pagina.getContent()).extracting(PerfilAcesso::getNome)
                .containsExactly("Antigo", "Atendente", "Sem acesso", "Vendedor");
    }

    @Test
    void migrationDeveCriarOPerfilSemAcessoComTodosOsMenusDesmarcados() {
        PerfilAcesso semAcesso = perfilAcessoRepository.listarParaSelecao().stream()
                .filter(perfil -> perfil.getNome().equals("Sem acesso"))
                .findFirst()
                .orElseThrow();
        PerfilAcesso comPermissoes = perfilAcessoRepository.buscarParaEdicao(semAcesso.getId()).orElseThrow();

        assertThat(comPermissoes.isAtivo()).isTrue();
        assertThat(comPermissoes.isAdministrador()).isFalse();
        assertThat(comPermissoes.getPermissoes()).extracting(PerfilAcessoPermissao::getMenu)
                .containsExactlyInAnyOrder(Menu.values());
        assertThat(comPermissoes.getPermissoes()).allSatisfy(permissao -> {
            assertThat(permissao.isLeitura()).isFalse();
            assertThat(permissao.isInclusao()).isFalse();
            assertThat(permissao.isAlteracao()).isFalse();
            assertThat(permissao.isExclusao()).isFalse();
        });
    }

    @Test
    void apenasAtivosETermoDevemFiltrar() {
        assertThat(perfilAcessoRepository.listar(true, null, PageRequest.of(0, 100)).getContent())
                .extracting(PerfilAcesso::getNome)
                .containsExactly("Atendente", "Sem acesso", "Vendedor");
        assertThat(perfilAcessoRepository.listar(false, "vend", PageRequest.of(0, 100)).getContent())
                .extracting(PerfilAcesso::getNome)
                .containsExactly("Vendedor");
    }

    @Test
    void selecaoDeveTrazerSoAsAtivasSemOAdministrador() {
        assertThat(perfilAcessoRepository.listarParaSelecao()).extracting(PerfilAcesso::getNome)
                .containsExactly("Atendente", "Sem acesso", "Vendedor");
    }

    @Test
    void administradorNaoDeveSerEditavel() {
        Long id = perfilAcessoRepository.buscarAdministrador().orElseThrow().getId();

        assertThat(perfilAcessoRepository.buscarEditavel(id)).isEmpty();
        assertThat(perfilAcessoRepository.buscarParaEdicao(id)).isEmpty();
    }

    @Test
    void buscarParaEdicaoDeveTrazerAsPermissoes() {
        PerfilAcesso perfil = perfilAcessoRepository.buscarParaEdicao(vendedor.getId()).orElseThrow();

        assertThat(perfil.getPermissoes()).extracting(PerfilAcessoPermissao::getMenu)
                .containsExactly(Menu.PLANOS);
    }

    @Test
    void nomeDeveSerComparadoSemDiferencaDeMaiusculas() {
        assertThat(perfilAcessoRepository.contarPorNome("vendedor", null)).isEqualTo(1);
        assertThat(perfilAcessoRepository.contarPorNome("vendedor", vendedor.getId())).isZero();
        assertThat(perfilAcessoRepository.contarPorNome("administrador", null)).isEqualTo(1);
    }

    private PerfilAcesso perfil(String nome, boolean ativo) {
        PerfilAcesso perfil = PerfilAcesso.builder().administrador(false).ativo(ativo).nome(nome).build();
        perfil.getPermissoes().add(PerfilAcessoPermissao.builder()
                .leitura(true)
                .menu(Menu.PLANOS)
                .perfilAcesso(perfil)
                .build());
        return perfil;
    }
}
