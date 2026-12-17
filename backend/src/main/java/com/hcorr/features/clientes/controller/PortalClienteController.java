package com.hcorr.features.clientes.controller;

import com.hcorr.features.clientes.dto.request.ClienteRequest;
import com.hcorr.features.clientes.dto.response.ClienteEditarResponse;
import com.hcorr.features.clientes.dto.response.ClienteListarResponse;
import com.hcorr.features.clientes.dto.response.ClienteResponse;
import com.hcorr.features.clientes.filter.ClienteFilter;
import com.hcorr.features.clientes.service.ServicoDeCliente;
import com.hcorr.shared.dto.PaginaResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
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
@RequestMapping("/portal/clientes")
@RequiredArgsConstructor
public class PortalClienteController {

    private final ServicoDeCliente servicoDeCliente;

    @GetMapping
    @PreAuthorize("hasAuthority('PORTAL:VENDEDOR')")
    public PaginaResponse<ClienteListarResponse> listar(
            @RequestParam(defaultValue = "false") boolean apenasAtivos,
            @RequestParam(required = false) String termo,
            @PageableDefault(size = 100) Pageable pagina) {
        return servicoDeCliente.listarDoVendedor(new ClienteFilter(apenasAtivos, termo), pagina);
    }

    @GetMapping("/{id}/editar")
    @PreAuthorize("hasAuthority('PORTAL:VENDEDOR')")
    public ClienteEditarResponse editar(@PathVariable Long id) {
        return servicoDeCliente.editarDoVendedor(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAuthority('PORTAL:VENDEDOR')")
    public ClienteResponse criar(@Valid @RequestBody ClienteRequest requisicao) {
        return servicoDeCliente.criarPeloVendedor(requisicao);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('PORTAL:VENDEDOR')")
    public ClienteResponse atualizar(@PathVariable Long id, @Valid @RequestBody ClienteRequest requisicao) {
        return servicoDeCliente.atualizarPeloVendedor(id, requisicao);
    }
}
