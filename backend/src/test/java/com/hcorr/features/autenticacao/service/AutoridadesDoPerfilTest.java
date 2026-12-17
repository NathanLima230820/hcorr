package com.hcorr.features.autenticacao.service;

import static org.assertj.core.api.Assertions.assertThat;

import com.hcorr.common.entity.Menu;
import com.hcorr.common.entity.PerfilAcesso;
import com.hcorr.common.entity.PerfilAcessoPermissao;
import java.util.List;
import org.junit.jupiter.api.Test;

class AutoridadesDoPerfilTest {

    @Test
    void cadaCheckboxMarcadoDeveVirarUmaAutoridadeMaisOAcessoAoMenu() {
        PerfilAcesso perfil = perfil(true, false);
        perfil.getPermissoes().add(permissao(Menu.PLANOS, true, false, true, false));

        assertThat(AutoridadesDoPerfil.de(perfil))
                .containsExactly("PLANOS:ACESSO", "PLANOS:INCLUSAO", "PLANOS:LEITURA");
    }

    @Test
    void perfilDeVendedorDeveDarSoOAcessoAoPortal() {
        PerfilAcesso perfil = PerfilAcesso.builder().ativo(true).nome("Vendedor (site)").vendedor(true).build();

        assertThat(AutoridadesDoPerfil.de(perfil)).containsExactly("PORTAL:VENDEDOR");
    }

    @Test
    void menuSemNenhumCheckboxNaoDeveDarAcesso() {
        PerfilAcesso perfil = perfil(true, false);
        perfil.getPermissoes().add(permissao(Menu.OPERADORAS, false, false, false, false));

        assertThat(AutoridadesDoPerfil.de(perfil)).isEmpty();
    }

    @Test
    void perfilInativoNaoDeveDarNenhumAcesso() {
        PerfilAcesso perfil = perfil(false, false);
        perfil.getPermissoes().add(permissao(Menu.PLANOS, true, true, true, true));

        assertThat(AutoridadesDoPerfil.de(perfil)).isEmpty();
    }

    @Test
    void administradorDeveTerTudoEmTodosOsMenusSemPrecisarDeLinhas() {
        List<String> autoridades = AutoridadesDoPerfil.de(perfil(true, true));

        assertThat(autoridades).hasSize(Menu.values().length * 5);
        assertThat(autoridades).contains("PERFIS_ACESSO:EXCLUSAO", "USUARIOS:ALTERACAO", "OPERADORAS:ACESSO");
    }

    private PerfilAcesso perfil(boolean ativo, boolean administrador) {
        return PerfilAcesso.builder().administrador(administrador).ativo(ativo).nome("Teste").build();
    }

    private PerfilAcessoPermissao permissao(Menu menu, boolean leitura, boolean alteracao, boolean inclusao,
            boolean exclusao) {
        return PerfilAcessoPermissao.builder()
                .alteracao(alteracao)
                .exclusao(exclusao)
                .inclusao(inclusao)
                .leitura(leitura)
                .menu(menu)
                .build();
    }
}
