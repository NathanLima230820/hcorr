package com.hcorr.features.planos.controller;

import com.hcorr.features.planos.dto.request.PlanoRequest;
import com.hcorr.features.planos.dto.response.PlanoEditarResponse;
import com.hcorr.features.planos.dto.response.PlanoListarResponse;
import com.hcorr.features.planos.dto.response.PlanoResponse;
import com.hcorr.features.planos.dto.response.PlanoSelecaoResponse;
import com.hcorr.features.planos.filter.PlanoFilter;
import com.hcorr.features.planos.service.ServicoDePlano;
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
@RequestMapping("/planos")
@RequiredArgsConstructor
public class PlanoController {

    private final ServicoDePlano servicoDePlano;

    @GetMapping
    @PreAuthorize("hasAuthority('PLANOS:ACESSO')")
    public PaginaResponse<PlanoListarResponse> listar(
            @RequestParam(defaultValue = "false") boolean apenasAtivos,
            @RequestParam(required = false) String termo,
            @PageableDefault(size = 100) Pageable pagina) {
        return servicoDePlano.listar(new PlanoFilter(apenasAtivos, termo), pagina);
    }

    @GetMapping("/selecao")
    @PreAuthorize("hasAnyAuthority('PLANOS:ACESSO', 'VENDEDORES:ACESSO')")
    public List<PlanoSelecaoResponse> selecao(@RequestParam Long operadoraId) {
        return servicoDePlano.selecao(operadoraId);
    }

    @GetMapping("/{id}/editar")
    @PreAuthorize("hasAnyAuthority('PLANOS:LEITURA', 'PLANOS:ALTERACAO')")
    public PlanoEditarResponse editar(@PathVariable Long id) {
        return servicoDePlano.editar(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAuthority('PLANOS:INCLUSAO')")
    public PlanoResponse criar(@Valid @RequestBody PlanoRequest requisicao) {
        return servicoDePlano.criar(requisicao);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('PLANOS:ALTERACAO')")
    public PlanoResponse atualizar(@PathVariable Long id, @Valid @RequestBody PlanoRequest requisicao) {
        return servicoDePlano.atualizar(id, requisicao);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasAuthority('PLANOS:EXCLUSAO')")
    public void excluir(@PathVariable Long id) {
        servicoDePlano.excluir(id);
    }
}
