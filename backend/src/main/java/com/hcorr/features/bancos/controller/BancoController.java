package com.hcorr.features.bancos.controller;

import com.hcorr.features.bancos.dto.request.BancoRequest;
import com.hcorr.features.bancos.dto.response.BancoEditarResponse;
import com.hcorr.features.bancos.dto.response.BancoListarResponse;
import com.hcorr.features.bancos.dto.response.BancoResponse;
import com.hcorr.features.bancos.dto.response.BancoSelecaoResponse;
import com.hcorr.features.bancos.filter.BancoFilter;
import com.hcorr.features.bancos.service.ServicoDeBanco;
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
@RequestMapping("/bancos")
@RequiredArgsConstructor
public class BancoController {

    private final ServicoDeBanco servicoDeBanco;

    @GetMapping
    @PreAuthorize("hasAuthority('BANCOS:ACESSO')")
    public PaginaResponse<BancoListarResponse> listar(
            @RequestParam(defaultValue = "false") boolean apenasAtivos,
            @RequestParam(required = false) String termo,
            @PageableDefault(size = 100) Pageable pagina) {
        return servicoDeBanco.listar(new BancoFilter(apenasAtivos, termo), pagina);
    }

    @GetMapping("/selecao")
    @PreAuthorize("hasAnyAuthority('BANCOS:ACESSO', 'VENDEDORES:ACESSO', 'PORTAL:VENDEDOR')")
    public List<BancoSelecaoResponse> selecao() {
        return servicoDeBanco.selecao();
    }

    @GetMapping("/{id}/editar")
    @PreAuthorize("hasAnyAuthority('BANCOS:LEITURA', 'BANCOS:ALTERACAO')")
    public BancoEditarResponse editar(@PathVariable Long id) {
        return servicoDeBanco.editar(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAuthority('BANCOS:INCLUSAO')")
    public BancoResponse criar(@Valid @RequestBody BancoRequest requisicao) {
        return servicoDeBanco.criar(requisicao);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('BANCOS:ALTERACAO')")
    public BancoResponse atualizar(@PathVariable Long id, @Valid @RequestBody BancoRequest requisicao) {
        return servicoDeBanco.atualizar(id, requisicao);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasAuthority('BANCOS:EXCLUSAO')")
    public void excluir(@PathVariable Long id) {
        servicoDeBanco.excluir(id);
    }
}
