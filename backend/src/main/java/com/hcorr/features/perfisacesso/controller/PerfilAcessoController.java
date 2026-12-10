package com.hcorr.features.perfisacesso.controller;

import com.hcorr.features.perfisacesso.dto.request.PerfilAcessoRequest;
import com.hcorr.features.perfisacesso.dto.response.PerfilAcessoEditarResponse;
import com.hcorr.features.perfisacesso.dto.response.PerfilAcessoListarResponse;
import com.hcorr.features.perfisacesso.dto.response.PerfilAcessoResponse;
import com.hcorr.features.perfisacesso.dto.response.PerfilAcessoSelecaoResponse;
import com.hcorr.features.perfisacesso.filter.PerfilAcessoFilter;
import com.hcorr.features.perfisacesso.service.ServicoDePerfilAcesso;
import com.hcorr.shared.dto.PaginaResponse;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/perfis-acesso")
@RequiredArgsConstructor
public class PerfilAcessoController {

    private final ServicoDePerfilAcesso servicoDePerfilAcesso;

    @GetMapping
    @PreAuthorize("hasAuthority('PERFIS_ACESSO:ACESSO')")
    public PaginaResponse<PerfilAcessoListarResponse> listar(
            @RequestParam(defaultValue = "false") boolean apenasAtivos,
            @RequestParam(required = false) String termo,
            @PageableDefault(size = 100) Pageable pagina) {
        return servicoDePerfilAcesso.listar(new PerfilAcessoFilter(apenasAtivos, termo), pagina);
    }

    @GetMapping("/selecao")
    @PreAuthorize("hasAnyAuthority('PERFIS_ACESSO:ACESSO', 'USUARIOS:ACESSO')")
    public List<PerfilAcessoSelecaoResponse> selecao() {
        return servicoDePerfilAcesso.selecao();
    }

    @GetMapping("/{id}/editar")
    @PreAuthorize("hasAnyAuthority('PERFIS_ACESSO:LEITURA', 'PERFIS_ACESSO:ALTERACAO')")
    public PerfilAcessoEditarResponse editar(@PathVariable Long id) {
        return servicoDePerfilAcesso.editar(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAuthority('PERFIS_ACESSO:INCLUSAO')")
    public PerfilAcessoResponse criar(@Valid @RequestBody PerfilAcessoRequest requisicao) {
        return servicoDePerfilAcesso.criar(requisicao);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('PERFIS_ACESSO:ALTERACAO')")
    public PerfilAcessoResponse atualizar(@PathVariable Long id, @Valid @RequestBody PerfilAcessoRequest requisicao) {
        return servicoDePerfilAcesso.atualizar(id, requisicao);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasAuthority('PERFIS_ACESSO:EXCLUSAO')")
    public void excluir(@PathVariable Long id) {
        servicoDePerfilAcesso.excluir(id);
    }
}
