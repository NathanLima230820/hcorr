package com.hcorr.features.tabelascomissao.controller;

import com.hcorr.features.tabelascomissao.dto.request.TabelaComissaoRequest;
import com.hcorr.features.tabelascomissao.dto.response.TabelaComissaoEditarResponse;
import com.hcorr.features.tabelascomissao.dto.response.TabelaComissaoListarResponse;
import com.hcorr.features.tabelascomissao.dto.response.TabelaComissaoResponse;
import com.hcorr.features.tabelascomissao.dto.response.TabelaComissaoSelecaoResponse;
import com.hcorr.features.tabelascomissao.filter.TabelaComissaoFilter;
import com.hcorr.features.tabelascomissao.service.ServicoDeTabelaComissao;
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
@RequestMapping("/tabelas-comissao")
@RequiredArgsConstructor
public class TabelaComissaoController {

    private final ServicoDeTabelaComissao servicoDeTabelaComissao;

    @GetMapping
    @PreAuthorize("hasAuthority('TABELAS_COMISSAO:ACESSO')")
    public PaginaResponse<TabelaComissaoListarResponse> listar(
            @RequestParam(defaultValue = "false") boolean apenasAtivos,
            @RequestParam(required = false) String termo,
            @PageableDefault(size = 100) Pageable pagina) {
        return servicoDeTabelaComissao.listar(new TabelaComissaoFilter(apenasAtivos, termo), pagina);
    }

    @GetMapping("/selecao")
    @PreAuthorize("hasAnyAuthority('TABELAS_COMISSAO:ACESSO', 'VENDEDORES:ACESSO')")
    public List<TabelaComissaoSelecaoResponse> selecao() {
        return servicoDeTabelaComissao.selecao();
    }

    @GetMapping("/{id}/editar")
    @PreAuthorize("hasAnyAuthority('TABELAS_COMISSAO:LEITURA', 'TABELAS_COMISSAO:ALTERACAO')")
    public TabelaComissaoEditarResponse editar(@PathVariable Long id) {
        return servicoDeTabelaComissao.editar(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAuthority('TABELAS_COMISSAO:INCLUSAO')")
    public TabelaComissaoResponse criar(@Valid @RequestBody TabelaComissaoRequest requisicao) {
        return servicoDeTabelaComissao.criar(requisicao);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('TABELAS_COMISSAO:ALTERACAO')")
    public TabelaComissaoResponse atualizar(@PathVariable Long id,
            @Valid @RequestBody TabelaComissaoRequest requisicao) {
        return servicoDeTabelaComissao.atualizar(id, requisicao);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasAuthority('TABELAS_COMISSAO:EXCLUSAO')")
    public void excluir(@PathVariable Long id) {
        servicoDeTabelaComissao.excluir(id);
    }
}
