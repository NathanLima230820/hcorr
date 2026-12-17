package com.hcorr.features.vendedores.controller;

import com.hcorr.features.vendedores.dto.request.VendedorRequest;
import com.hcorr.features.vendedores.dto.response.VendedorEditarResponse;
import com.hcorr.features.vendedores.dto.response.VendedorListarResponse;
import com.hcorr.features.vendedores.dto.response.VendedorResponse;
import com.hcorr.features.vendedores.filter.VendedorFilter;
import com.hcorr.features.vendedores.service.ServicoDeVendedor;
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
@RequestMapping("/vendedores")
@RequiredArgsConstructor
public class VendedorController {

    private final ServicoDeVendedor servicoDeVendedor;

    @GetMapping
    @PreAuthorize("hasAuthority('VENDEDORES:ACESSO')")
    public PaginaResponse<VendedorListarResponse> listar(
            @RequestParam(defaultValue = "false") boolean apenasAtivos,
            @RequestParam(required = false) String termo,
            @PageableDefault(size = 100) Pageable pagina) {
        return servicoDeVendedor.listar(new VendedorFilter(apenasAtivos, termo), pagina);
    }

    @GetMapping("/{id}/editar")
    @PreAuthorize("hasAnyAuthority('VENDEDORES:LEITURA', 'VENDEDORES:ALTERACAO')")
    public VendedorEditarResponse editar(@PathVariable Long id) {
        return servicoDeVendedor.editar(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAuthority('VENDEDORES:INCLUSAO')")
    public VendedorResponse criar(@Valid @RequestBody VendedorRequest requisicao) {
        return servicoDeVendedor.criar(requisicao);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('VENDEDORES:ALTERACAO')")
    public VendedorResponse atualizar(@PathVariable Long id, @Valid @RequestBody VendedorRequest requisicao) {
        return servicoDeVendedor.atualizar(id, requisicao);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasAuthority('VENDEDORES:EXCLUSAO')")
    public void excluir(@PathVariable Long id) {
        servicoDeVendedor.excluir(id);
    }
}
