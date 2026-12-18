package com.hcorr.features.operadoras.controller;

import com.hcorr.features.operadoras.dto.request.OperadoraRequest;
import com.hcorr.features.operadoras.dto.response.OperadoraEditarResponse;
import com.hcorr.features.operadoras.dto.response.OperadoraListarResponse;
import com.hcorr.features.operadoras.dto.response.OperadoraResponse;
import com.hcorr.features.operadoras.dto.response.OperadoraSelecaoResponse;
import com.hcorr.features.operadoras.filter.OperadoraFilter;
import com.hcorr.features.operadoras.service.ServicoDeOperadora;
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
@RequestMapping("/operadoras")
@RequiredArgsConstructor
public class OperadoraController {

    private final ServicoDeOperadora servicoDeOperadora;

    @GetMapping
    @PreAuthorize("hasAuthority('OPERADORAS:ACESSO')")
    public PaginaResponse<OperadoraListarResponse> listar(
            @RequestParam(defaultValue = "false") boolean apenasAtivos,
            @RequestParam(required = false) String termo,
            @PageableDefault(size = 100) Pageable pagina) {
        return servicoDeOperadora.listar(new OperadoraFilter(apenasAtivos, termo), pagina);
    }

    @GetMapping("/selecao")
    @PreAuthorize("hasAnyAuthority('OPERADORAS:ACESSO', 'PLANOS:ACESSO', 'TABELAS_PRECO:ACESSO', 'VENDEDORES:ACESSO')")
    public List<OperadoraSelecaoResponse> selecao() {
        return servicoDeOperadora.selecao();
    }

    @GetMapping("/{id}/editar")
    @PreAuthorize("hasAnyAuthority('OPERADORAS:LEITURA', 'OPERADORAS:ALTERACAO')")
    public OperadoraEditarResponse editar(@PathVariable Long id) {
        return servicoDeOperadora.editar(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAuthority('OPERADORAS:INCLUSAO')")
    public OperadoraResponse criar(@Valid @RequestBody OperadoraRequest requisicao) {
        return servicoDeOperadora.criar(requisicao);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('OPERADORAS:ALTERACAO')")
    public OperadoraResponse atualizar(@PathVariable Long id, @Valid @RequestBody OperadoraRequest requisicao) {
        return servicoDeOperadora.atualizar(id, requisicao);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasAuthority('OPERADORAS:EXCLUSAO')")
    public void excluir(@PathVariable Long id) {
        servicoDeOperadora.excluir(id);
    }
}
