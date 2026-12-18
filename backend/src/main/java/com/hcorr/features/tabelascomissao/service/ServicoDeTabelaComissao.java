package com.hcorr.features.tabelascomissao.service;

import com.hcorr.common.entity.TabelaComissao;
import com.hcorr.common.entity.TabelaComissaoParcela;
import com.hcorr.common.repository.TabelaComissaoRepository;
import com.hcorr.common.repository.VendedorComissaoRepository;
import com.hcorr.features.tabelascomissao.dto.request.ParcelaRequest;
import com.hcorr.features.tabelascomissao.dto.request.TabelaComissaoRequest;
import com.hcorr.features.tabelascomissao.dto.response.TabelaComissaoEditarResponse;
import com.hcorr.features.tabelascomissao.dto.response.TabelaComissaoListarResponse;
import com.hcorr.features.tabelascomissao.dto.response.TabelaComissaoResponse;
import com.hcorr.features.tabelascomissao.dto.response.TabelaComissaoSelecaoResponse;
import com.hcorr.features.tabelascomissao.filter.TabelaComissaoFilter;
import com.hcorr.shared.dto.PaginaResponse;
import com.hcorr.shared.exception.RecursoNaoEncontradoException;
import com.hcorr.shared.exception.RegraNegocioException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Locale;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ServicoDeTabelaComissao {

    private static final String EM_USO = "Não é possível excluir: a tabela está vinculada a vendedores!";
    private static final String NAO_ENCONTRADA = "Tabela de comissão não encontrada!";
    private static final String NOME_EM_USO = "Já existe tabela de comissão com este nome!";
    private static final String VIGENCIA_INVERTIDA = "O fim da vigência não pode ser antes do início!";

    private final TabelaComissaoRepository tabelaComissaoRepository;
    private final VendedorComissaoRepository vendedorComissaoRepository;

    @Transactional(readOnly = true)
    public PaginaResponse<TabelaComissaoListarResponse> listar(TabelaComissaoFilter filtro, Pageable pagina) {
        return PaginaResponse.de(
                tabelaComissaoRepository.listar(filtro.apenasAtivos(), termoDe(filtro), pagina),
                TabelaComissaoListarResponse::from);
    }

    @Transactional(readOnly = true)
    public List<TabelaComissaoSelecaoResponse> selecao() {
        return tabelaComissaoRepository.listarParaSelecao().stream()
                .map(TabelaComissaoSelecaoResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public TabelaComissaoEditarResponse editar(Long id) {
        return TabelaComissaoEditarResponse.from(buscar(id));
    }

    @Transactional
    public TabelaComissaoResponse criar(TabelaComissaoRequest requisicao) {
        TabelaComissao tabela = TabelaComissao.builder().build();
        preencher(tabela, requisicao, null);
        return TabelaComissaoResponse.from(tabelaComissaoRepository.save(tabela));
    }

    @Transactional
    public TabelaComissaoResponse atualizar(Long id, TabelaComissaoRequest requisicao) {
        TabelaComissao tabela = buscar(id);
        preencher(tabela, requisicao, id);
        return TabelaComissaoResponse.from(tabelaComissaoRepository.save(tabela));
    }

    @Transactional
    public void excluir(Long id) {
        TabelaComissao tabela = buscar(id);
        if (vendedorComissaoRepository.contarPorTabela(id) > 0) {
            throw new RegraNegocioException(EM_USO);
        }
        tabelaComissaoRepository.delete(tabela);
    }

    private void preencher(TabelaComissao tabela, TabelaComissaoRequest requisicao, Long id) {
        String nome = requisicao.nome().trim();
        if (tabelaComissaoRepository.contarPorNome(nome.toLowerCase(Locale.ROOT), id) > 0) {
            throw new RegraNegocioException(NOME_EM_USO);
        }
        if (requisicao.vigenciaFim() != null && requisicao.vigenciaFim().isBefore(requisicao.vigenciaInicio())) {
            throw new RegraNegocioException(VIGENCIA_INVERTIDA);
        }

        tabela.setAtivo(requisicao.ativo());
        tabela.setNome(nome);
        tabela.setVigenciaFim(requisicao.vigenciaFim());
        tabela.setVigenciaInicio(requisicao.vigenciaInicio());

        List<TabelaComissaoParcela> atuais = tabela.getParcelas();
        List<ParcelaRequest> novas = requisicao.parcelas();
        for (int indice = 0; indice < novas.size(); indice++) {
            TabelaComissaoParcela parcela;
            if (indice < atuais.size()) {
                parcela = atuais.get(indice);
            } else {
                parcela = TabelaComissaoParcela.builder().ordem(indice + 1).tabelaComissao(tabela).build();
                atuais.add(parcela);
            }
            ParcelaRequest nova = novas.get(indice);
            parcela.setPercentualCorretora(escala(nova.percentualCorretora()));
            parcela.setPercentualVendedor(escala(nova.percentualVendedor()));
            parcela.setVitalicio(indice == novas.size() - 1);
        }
        while (atuais.size() > novas.size()) {
            atuais.remove(atuais.size() - 1);
        }
    }

    private TabelaComissao buscar(Long id) {
        return tabelaComissaoRepository.buscarParaEdicao(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException(NAO_ENCONTRADA));
    }

    private BigDecimal escala(BigDecimal valor) {
        return valor.setScale(2, RoundingMode.UNNECESSARY);
    }

    private String termoDe(TabelaComissaoFilter filtro) {
        if (filtro.termo() == null || filtro.termo().isBlank()) {
            return null;
        }
        return filtro.termo().trim().toLowerCase(Locale.ROOT);
    }
}
