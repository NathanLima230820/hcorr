package com.hcorr.features.tabelaspreco.controller;

import com.hcorr.features.tabelaspreco.dto.request.TabelaPrecoRequest;
import com.hcorr.features.tabelaspreco.dto.response.PlanoDaTabelaResponse;
import com.hcorr.features.tabelaspreco.dto.response.TabelaPrecoEditarResponse;
import com.hcorr.features.tabelaspreco.dto.response.TabelaPrecoListarResponse;
import com.hcorr.features.tabelaspreco.dto.response.TabelaPrecoResponse;
import com.hcorr.features.tabelaspreco.filter.TabelaPrecoFilter;
import com.hcorr.features.tabelaspreco.service.ServicoDeTabelaPreco;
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
@RequestMapping("/tabelas-preco")
@RequiredArgsConstructor
public class TabelaPrecoController {

    private final ServicoDeTabelaPreco servicoDeTabelaPreco;

    @GetMapping
    @PreAuthorize("hasAuthority('TABELAS_PRECO:ACESSO')")
    public PaginaResponse<TabelaPrecoListarResponse> listar(
            @RequestParam(defaultValue = "false") boolean apenasAtivos,
            @RequestParam(required = false) String termo,
            @PageableDefault(size = 100) Pageable pagina) {
        return servicoDeTabelaPreco.listar(new TabelaPrecoFilter(apenasAtivos, termo), pagina);
    }

    @GetMapping("/planos")
    @PreAuthorize("hasAuthority('TABELAS_PRECO:ACESSO')")
    public List<PlanoDaTabelaResponse> planosDaOperadora(@RequestParam Long operadoraId) {
        return servicoDeTabelaPreco.planosDaOperadora(operadoraId);
    }

    @GetMapping("/{id}/editar")
    @PreAuthorize("hasAnyAuthority('TABELAS_PRECO:LEITURA', 'TABELAS_PRECO:ALTERACAO')")
    public TabelaPrecoEditarResponse editar(@PathVariable Long id) {
        return servicoDeTabelaPreco.editar(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAuthority('TABELAS_PRECO:INCLUSAO')")
    public TabelaPrecoResponse criar(@Valid @RequestBody TabelaPrecoRequest requisicao) {
        return servicoDeTabelaPreco.criar(requisicao);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('TABELAS_PRECO:ALTERACAO')")
    public TabelaPrecoResponse atualizar(@PathVariable Long id, @Valid @RequestBody TabelaPrecoRequest requisicao) {
        return servicoDeTabelaPreco.atualizar(id, requisicao);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasAuthority('TABELAS_PRECO:EXCLUSAO')")
    public void excluir(@PathVariable Long id) {
        servicoDeTabelaPreco.excluir(id);
    }
}
