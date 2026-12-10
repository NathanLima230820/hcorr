package com.hcorr.features.perfisacesso.service;

import com.hcorr.common.entity.Menu;
import com.hcorr.common.entity.PerfilAcesso;
import com.hcorr.common.entity.PerfilAcessoPermissao;
import com.hcorr.common.repository.PerfilAcessoRepository;
import com.hcorr.common.repository.UsuarioRepository;
import com.hcorr.features.perfisacesso.dto.request.PerfilAcessoRequest;
import com.hcorr.features.perfisacesso.dto.request.PermissaoRequest;
import com.hcorr.features.perfisacesso.dto.response.PerfilAcessoEditarResponse;
import com.hcorr.features.perfisacesso.dto.response.PerfilAcessoListarResponse;
import com.hcorr.features.perfisacesso.dto.response.PerfilAcessoResponse;
import com.hcorr.features.perfisacesso.dto.response.PerfilAcessoSelecaoResponse;
import com.hcorr.features.perfisacesso.filter.PerfilAcessoFilter;
import com.hcorr.shared.dto.PaginaResponse;
import com.hcorr.shared.exception.RecursoNaoEncontradoException;
import com.hcorr.shared.exception.RegraNegocioException;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ServicoDePerfilAcesso {

    private static final String COM_USUARIOS = "Não é possível excluir: o perfil de acesso tem usuários vinculados!";
    private static final String MENU_REPETIDO = "Cada menu pode aparecer uma vez só nas permissões!";
    private static final String NAO_ENCONTRADO = "Perfil de acesso não encontrado!";
    private static final String NOME_EM_USO = "Já existe perfil de acesso com este nome!";

    private final PerfilAcessoRepository perfilAcessoRepository;
    private final UsuarioRepository usuarioRepository;

    @Transactional(readOnly = true)
    public PaginaResponse<PerfilAcessoListarResponse> listar(PerfilAcessoFilter filtro, Pageable pagina) {
        return PaginaResponse.de(
                perfilAcessoRepository.listar(filtro.apenasAtivos(), termoDe(filtro), pagina),
                PerfilAcessoListarResponse::from);
    }

    @Transactional(readOnly = true)
    public List<PerfilAcessoSelecaoResponse> selecao() {
        return perfilAcessoRepository.listarParaSelecao().stream()
                .map(PerfilAcessoSelecaoResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public PerfilAcessoEditarResponse editar(Long id) {
        return PerfilAcessoEditarResponse.from(perfilAcessoRepository.buscarParaEdicao(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException(NAO_ENCONTRADO)));
    }

    @Transactional
    public PerfilAcessoResponse criar(PerfilAcessoRequest requisicao) {
        String nome = requisicao.nome().trim();
        validarNome(nome, null);
        Map<Menu, PermissaoRequest> porMenu = porMenu(requisicao);

        PerfilAcesso perfil = PerfilAcesso.builder()
                .administrador(false)
                .ativo(requisicao.ativo())
                .nome(nome)
                .build();

        for (Menu menu : Menu.values()) {
            PerfilAcessoPermissao permissao = PerfilAcessoPermissao.builder()
                    .menu(menu)
                    .perfilAcesso(perfil)
                    .build();
            aplicar(permissao, porMenu.get(menu));
            perfil.getPermissoes().add(permissao);
        }

        return PerfilAcessoResponse.from(perfilAcessoRepository.save(perfil));
    }

    @Transactional
    public PerfilAcessoResponse atualizar(Long id, PerfilAcessoRequest requisicao) {
        PerfilAcesso perfil = perfilAcessoRepository.buscarParaEdicao(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException(NAO_ENCONTRADO));
        String nome = requisicao.nome().trim();
        validarNome(nome, id);
        Map<Menu, PermissaoRequest> porMenu = porMenu(requisicao);

        perfil.setAtivo(requisicao.ativo());
        perfil.setNome(nome);

        for (Menu menu : Menu.values()) {
            PerfilAcessoPermissao permissao = perfil.getPermissoes().stream()
                    .filter(existente -> existente.getMenu() == menu)
                    .findFirst()
                    .orElseGet(() -> {
                        PerfilAcessoPermissao nova = PerfilAcessoPermissao.builder()
                                .menu(menu)
                                .perfilAcesso(perfil)
                                .build();
                        perfil.getPermissoes().add(nova);
                        return nova;
                    });
            aplicar(permissao, porMenu.get(menu));
        }

        return PerfilAcessoResponse.from(perfilAcessoRepository.save(perfil));
    }

    @Transactional
    public void excluir(Long id) {
        PerfilAcesso perfil = perfilAcessoRepository.buscarEditavel(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException(NAO_ENCONTRADO));

        if (usuarioRepository.contarPorPerfilAcesso(id) > 0) {
            throw new RegraNegocioException(COM_USUARIOS);
        }

        perfilAcessoRepository.delete(perfil);
    }

    private Map<Menu, PermissaoRequest> porMenu(PerfilAcessoRequest requisicao) {
        Map<Menu, PermissaoRequest> porMenu = new EnumMap<>(Menu.class);
        for (PermissaoRequest permissao : requisicao.permissoes()) {
            if (porMenu.put(permissao.menu(), permissao) != null) {
                throw new RegraNegocioException(MENU_REPETIDO);
            }
        }
        return porMenu;
    }

    private void aplicar(PerfilAcessoPermissao permissao, PermissaoRequest requisicao) {
        permissao.setAlteracao(requisicao != null && requisicao.alteracao());
        permissao.setExclusao(requisicao != null && requisicao.exclusao());
        permissao.setInclusao(requisicao != null && requisicao.inclusao());
        permissao.setLeitura(requisicao != null && requisicao.leitura());
    }

    private void validarNome(String nome, Long id) {
        if (perfilAcessoRepository.contarPorNome(nome.toLowerCase(), id) > 0) {
            throw new RegraNegocioException(NOME_EM_USO);
        }
    }

    private String termoDe(PerfilAcessoFilter filtro) {
        if (filtro.termo() == null || filtro.termo().isBlank()) {
            return null;
        }
        return filtro.termo().trim().toLowerCase();
    }
}
