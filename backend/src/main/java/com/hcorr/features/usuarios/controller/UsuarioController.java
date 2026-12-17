package com.hcorr.features.usuarios.controller;

import com.hcorr.features.usuarios.dto.request.UsuarioRequest;
import com.hcorr.features.usuarios.dto.response.UsuarioEditarResponse;
import com.hcorr.features.usuarios.dto.response.UsuarioListarResponse;
import com.hcorr.features.usuarios.dto.response.UsuarioResponse;
import com.hcorr.features.usuarios.filter.UsuarioFilter;
import com.hcorr.features.usuarios.service.ServicoDeUsuario;
import com.hcorr.shared.dto.PaginaResponse;
import jakarta.validation.Valid;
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
@RequestMapping("/usuarios")
@RequiredArgsConstructor
public class UsuarioController {

    private final ServicoDeUsuario servicoDeUsuario;

    @GetMapping
    @PreAuthorize("hasAuthority('USUARIOS:ACESSO')")
    public PaginaResponse<UsuarioListarResponse> listar(
            @RequestParam(defaultValue = "false") boolean apenasAtivos,
            @RequestParam(required = false) String termo,
            @PageableDefault(size = 100) Pageable pagina) {
        return servicoDeUsuario.listar(new UsuarioFilter(apenasAtivos, termo), pagina);
    }

    @GetMapping("/{id}/editar")
    @PreAuthorize("hasAnyAuthority('USUARIOS:LEITURA', 'USUARIOS:ALTERACAO')")
    public UsuarioEditarResponse editar(@PathVariable Long id) {
        return servicoDeUsuario.editar(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAuthority('USUARIOS:INCLUSAO')")
    public UsuarioResponse criar(@Valid @RequestBody UsuarioRequest requisicao) {
        return servicoDeUsuario.criar(requisicao);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('USUARIOS:ALTERACAO')")
    public UsuarioResponse atualizar(@PathVariable Long id, @Valid @RequestBody UsuarioRequest requisicao) {
        return servicoDeUsuario.atualizar(id, requisicao);
    }

    @PostMapping("/{id}/redefinir-senha")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasAuthority('USUARIOS:ALTERACAO')")
    public void redefinirSenha(@PathVariable Long id) {
        servicoDeUsuario.redefinirSenha(id);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasAuthority('USUARIOS:EXCLUSAO')")
    public void excluir(@PathVariable Long id) {
        servicoDeUsuario.excluir(id);
    }
}
