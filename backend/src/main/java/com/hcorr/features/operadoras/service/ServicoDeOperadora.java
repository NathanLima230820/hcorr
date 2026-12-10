package com.hcorr.features.operadoras.service;

import com.hcorr.common.entity.Operadora;
import com.hcorr.common.repository.OperadoraRepository;
import com.hcorr.common.repository.PlanoRepository;
import com.hcorr.features.operadoras.dto.request.OperadoraRequest;
import com.hcorr.features.operadoras.dto.response.OperadoraEditarResponse;
import com.hcorr.features.operadoras.dto.response.OperadoraListarResponse;
import com.hcorr.features.operadoras.dto.response.OperadoraResponse;
import com.hcorr.features.operadoras.dto.response.OperadoraSelecaoResponse;
import com.hcorr.features.operadoras.filter.OperadoraFilter;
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
public class ServicoDeOperadora {

    private static final String CNPJ_EM_USO = "Já existe operadora com este CNPJ!";
    private static final String CODIGO_ANS_EM_USO = "Já existe operadora com este código na ANS!";
    private static final String COM_PLANOS = "Não é possível excluir: a operadora tem planos vinculados!";
    private static final String NAO_ENCONTRADA = "Operadora não encontrada!";

    private final OperadoraRepository operadoraRepository;
    private final PlanoRepository planoRepository;

    @Transactional(readOnly = true)
    public PaginaResponse<OperadoraListarResponse> listar(OperadoraFilter filtro, Pageable pagina) {
        return PaginaResponse.de(
                operadoraRepository.listar(filtro.apenasAtivos(), termoDe(filtro), pagina),
                OperadoraListarResponse::from);
    }

    @Transactional(readOnly = true)
    public List<OperadoraSelecaoResponse> selecao() {
        return operadoraRepository.listarParaSelecao().stream()
                .map(OperadoraSelecaoResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public OperadoraEditarResponse editar(Long id) {
        return OperadoraEditarResponse.from(buscar(id));
    }

    @Transactional
    public OperadoraResponse criar(OperadoraRequest requisicao) {
        String cnpj = cnpjDe(requisicao);
        String codigoAns = requisicao.codigoAns().trim();

        validarCnpj(cnpj, null);
        validarCodigoAns(codigoAns, null);

        Operadora operadora = Operadora.builder()
                .ativo(requisicao.ativo())
                .cnpj(cnpj)
                .codigoAns(codigoAns)
                .nome(requisicao.nome().trim())
                .build();

        return OperadoraResponse.from(operadoraRepository.save(operadora));
    }

    @Transactional
    public OperadoraResponse atualizar(Long id, OperadoraRequest requisicao) {
        Operadora operadora = buscar(id);
        String cnpj = cnpjDe(requisicao);
        String codigoAns = requisicao.codigoAns().trim();

        validarCnpj(cnpj, id);
        validarCodigoAns(codigoAns, id);

        operadora.setAtivo(requisicao.ativo());
        operadora.setCnpj(cnpj);
        operadora.setCodigoAns(codigoAns);
        operadora.setNome(requisicao.nome().trim());

        return OperadoraResponse.from(operadoraRepository.save(operadora));
    }

    @Transactional
    public void excluir(Long id) {
        Operadora operadora = buscar(id);
        if (planoRepository.contarPorOperadora(id) > 0) {
            throw new RegraNegocioException(COM_PLANOS);
        }
        operadoraRepository.delete(operadora);
    }

    private Operadora buscar(Long id) {
        return operadoraRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException(NAO_ENCONTRADA));
    }

    private void validarCnpj(String cnpj, Long id) {
        if (operadoraRepository.contarPorCnpj(cnpj, id) > 0) {
            throw new RegraNegocioException(CNPJ_EM_USO);
        }
    }

    private void validarCodigoAns(String codigoAns, Long id) {
        if (operadoraRepository.contarPorCodigoAns(codigoAns, id) > 0) {
            throw new RegraNegocioException(CODIGO_ANS_EM_USO);
        }
    }

    private String cnpjDe(OperadoraRequest requisicao) {
        return requisicao.cnpj().replaceAll("\\D", "");
    }

    private String termoDe(OperadoraFilter filtro) {
        if (filtro.termo() == null || filtro.termo().isBlank()) {
            return null;
        }
        return filtro.termo().trim().toLowerCase();
    }
}
