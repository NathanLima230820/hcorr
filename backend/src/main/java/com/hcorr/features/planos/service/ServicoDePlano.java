package com.hcorr.features.planos.service;

import com.hcorr.common.entity.Operadora;
import com.hcorr.common.entity.Plano;
import com.hcorr.common.repository.OperadoraRepository;
import com.hcorr.common.repository.PlanoRepository;
import com.hcorr.common.repository.TabelaPrecoRepository;
import com.hcorr.common.repository.VendedorComissaoRepository;
import com.hcorr.features.planos.dto.request.PlanoRequest;
import com.hcorr.features.planos.dto.response.PlanoEditarResponse;
import com.hcorr.features.planos.dto.response.PlanoListarResponse;
import com.hcorr.features.planos.dto.response.PlanoResponse;
import com.hcorr.features.planos.dto.response.PlanoSelecaoResponse;
import com.hcorr.features.planos.filter.PlanoFilter;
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
public class ServicoDePlano {

    private static final String CODIGO_ANS_EM_USO = "Já existe plano com este código na ANS!";
    private static final String EM_COMISSAO_DE_VENDEDOR =
            "Não é possível excluir: o plano está em comissões de vendedores!";
    private static final String EM_TABELA_DE_PRECO = "Não é possível excluir: o plano está em tabelas de preço!";
    private static final String NAO_ENCONTRADO = "Plano não encontrado!";
    private static final String OPERADORA_INATIVA = "A operadora selecionada está inativa!";
    private static final String OPERADORA_INVALIDA = "Selecione uma operadora válida!";

    private final OperadoraRepository operadoraRepository;
    private final PlanoRepository planoRepository;
    private final TabelaPrecoRepository tabelaPrecoRepository;
    private final VendedorComissaoRepository vendedorComissaoRepository;

    @Transactional(readOnly = true)
    public PaginaResponse<PlanoListarResponse> listar(PlanoFilter filtro, Pageable pagina) {
        return PaginaResponse.de(
                planoRepository.listar(filtro.apenasAtivos(), termoDe(filtro), pagina),
                PlanoListarResponse::from);
    }

    @Transactional(readOnly = true)
    public PlanoEditarResponse editar(Long id) {
        return PlanoEditarResponse.from(planoRepository.buscarParaEdicao(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException(NAO_ENCONTRADO)));
    }

    @Transactional
    public PlanoResponse criar(PlanoRequest requisicao) {
        String codigoAns = requisicao.codigoAns().trim();
        validarCodigoAns(codigoAns, null);

        Operadora operadora = operadoraDe(requisicao);
        if (!operadora.isAtivo()) {
            throw new RegraNegocioException(OPERADORA_INATIVA);
        }

        Plano plano = Plano.builder()
                .acomodacao(requisicao.acomodacao())
                .ativo(requisicao.ativo())
                .codigoAns(codigoAns)
                .nome(requisicao.nome().trim())
                .operadora(operadora)
                .build();

        return PlanoResponse.from(planoRepository.save(plano));
    }

    @Transactional
    public PlanoResponse atualizar(Long id, PlanoRequest requisicao) {
        Plano plano = buscar(id);
        String codigoAns = requisicao.codigoAns().trim();
        validarCodigoAns(codigoAns, id);

        if (!plano.getOperadora().getId().equals(requisicao.operadoraId())) {
            Operadora operadora = operadoraDe(requisicao);
            if (!operadora.isAtivo()) {
                throw new RegraNegocioException(OPERADORA_INATIVA);
            }
            plano.setOperadora(operadora);
        }

        plano.setAcomodacao(requisicao.acomodacao());
        plano.setAtivo(requisicao.ativo());
        plano.setCodigoAns(codigoAns);
        plano.setNome(requisicao.nome().trim());

        return PlanoResponse.from(planoRepository.save(plano));
    }

    @Transactional
    public void excluir(Long id) {
        Plano plano = buscar(id);
        if (tabelaPrecoRepository.contarPorPlano(id) > 0) {
            throw new RegraNegocioException(EM_TABELA_DE_PRECO);
        }
        if (vendedorComissaoRepository.contarPorPlano(id) > 0) {
            throw new RegraNegocioException(EM_COMISSAO_DE_VENDEDOR);
        }
        planoRepository.delete(plano);
    }

    @Transactional(readOnly = true)
    public List<PlanoSelecaoResponse> selecao(Long operadoraId) {
        return planoRepository.listarAtivosDaOperadora(operadoraId).stream()
                .map(PlanoSelecaoResponse::from)
                .toList();
    }

    private Plano buscar(Long id) {
        return planoRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException(NAO_ENCONTRADO));
    }

    private Operadora operadoraDe(PlanoRequest requisicao) {
        return operadoraRepository.findById(requisicao.operadoraId())
                .orElseThrow(() -> new RegraNegocioException(OPERADORA_INVALIDA));
    }

    private void validarCodigoAns(String codigoAns, Long id) {
        if (planoRepository.contarPorCodigoAns(codigoAns, id) > 0) {
            throw new RegraNegocioException(CODIGO_ANS_EM_USO);
        }
    }

    private String termoDe(PlanoFilter filtro) {
        if (filtro.termo() == null || filtro.termo().isBlank()) {
            return null;
        }
        return filtro.termo().trim().toLowerCase();
    }
}
