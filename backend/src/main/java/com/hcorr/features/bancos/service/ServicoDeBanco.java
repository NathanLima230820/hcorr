package com.hcorr.features.bancos.service;

import com.hcorr.common.entity.Banco;
import com.hcorr.common.repository.BancoRepository;
import com.hcorr.common.repository.VendedorRepository;
import com.hcorr.features.bancos.dto.request.BancoRequest;
import com.hcorr.features.bancos.dto.response.BancoEditarResponse;
import com.hcorr.features.bancos.dto.response.BancoListarResponse;
import com.hcorr.features.bancos.dto.response.BancoResponse;
import com.hcorr.features.bancos.dto.response.BancoSelecaoResponse;
import com.hcorr.features.bancos.filter.BancoFilter;
import com.hcorr.shared.dto.PaginaResponse;
import com.hcorr.shared.exception.RecursoNaoEncontradoException;
import com.hcorr.shared.exception.RegraNegocioException;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ServicoDeBanco {

    private static final String CODIGO_EM_USO = "Já existe banco com este código!";
    private static final String COM_VENDEDORES = "Não é possível excluir: o banco está em cadastros de vendedores!";
    private static final String NAO_ENCONTRADO = "Banco não encontrado!";

    private final BancoRepository bancoRepository;
    private final VendedorRepository vendedorRepository;

    @Transactional(readOnly = true)
    public PaginaResponse<BancoListarResponse> listar(BancoFilter filtro, Pageable pagina) {
        return PaginaResponse.de(
                bancoRepository.listar(filtro.apenasAtivos(), termoDe(filtro), pagina),
                BancoListarResponse::from);
    }

    @Transactional(readOnly = true)
    public List<BancoSelecaoResponse> selecao() {
        return bancoRepository.listarParaSelecao().stream()
                .map(BancoSelecaoResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public BancoEditarResponse editar(Long id) {
        return BancoEditarResponse.from(buscar(id));
    }

    @Transactional
    public BancoResponse criar(BancoRequest requisicao) {
        String codigo = requisicao.codigo().trim();
        validarCodigo(codigo, null);

        Banco banco = Banco.builder()
                .ativo(requisicao.ativo())
                .codigo(codigo)
                .nome(requisicao.nome().trim())
                .build();

        return BancoResponse.from(bancoRepository.save(banco));
    }

    @Transactional
    public BancoResponse atualizar(Long id, BancoRequest requisicao) {
        Banco banco = buscar(id);
        String codigo = requisicao.codigo().trim();
        validarCodigo(codigo, id);

        banco.setAtivo(requisicao.ativo());
        banco.setCodigo(codigo);
        banco.setNome(requisicao.nome().trim());

        return BancoResponse.from(bancoRepository.save(banco));
    }

    @Transactional
    public void excluir(Long id) {
        Banco banco = buscar(id);
        if (vendedorRepository.contarPorBanco(id) > 0) {
            throw new RegraNegocioException(COM_VENDEDORES);
        }
        bancoRepository.delete(banco);
    }

    private Banco buscar(Long id) {
        return bancoRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException(NAO_ENCONTRADO));
    }

    private void validarCodigo(String codigo, Long id) {
        if (bancoRepository.contarPorCodigo(codigo, id) > 0) {
            throw new RegraNegocioException(CODIGO_EM_USO);
        }
    }

    private String termoDe(BancoFilter filtro) {
        if (filtro.termo() == null || filtro.termo().isBlank()) {
            return null;
        }
        return filtro.termo().trim().toLowerCase();
    }
}
