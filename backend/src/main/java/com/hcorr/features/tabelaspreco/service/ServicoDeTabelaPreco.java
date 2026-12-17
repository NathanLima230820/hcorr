package com.hcorr.features.tabelaspreco.service;

import com.hcorr.common.entity.Operadora;
import com.hcorr.common.entity.Plano;
import com.hcorr.common.entity.TabelaPreco;
import com.hcorr.common.entity.TabelaPrecoFaixa;
import com.hcorr.common.repository.OperadoraRepository;
import com.hcorr.common.repository.PlanoRepository;
import com.hcorr.common.repository.TabelaPrecoRepository;
import com.hcorr.features.tabelaspreco.dto.request.FaixaRequest;
import com.hcorr.features.tabelaspreco.dto.request.TabelaPrecoRequest;
import com.hcorr.features.tabelaspreco.dto.request.ValorRequest;
import com.hcorr.features.tabelaspreco.dto.response.PlanoDaTabelaResponse;
import com.hcorr.features.tabelaspreco.dto.response.TabelaPrecoEditarResponse;
import com.hcorr.features.tabelaspreco.dto.response.TabelaPrecoListarResponse;
import com.hcorr.features.tabelaspreco.dto.response.TabelaPrecoResponse;
import com.hcorr.features.tabelaspreco.filter.TabelaPrecoFilter;
import com.hcorr.shared.dto.PaginaResponse;
import com.hcorr.shared.exception.RecursoNaoEncontradoException;
import com.hcorr.shared.exception.RegraNegocioException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ServicoDeTabelaPreco {

    private static final String FAIXA_ABERTA_NO_MEIO = "Só a última faixa pode ficar sem idade final!";
    private static final String FAIXA_COM_BURACO = "A faixa %d deve começar em %d anos, logo depois da anterior!";
    private static final String FAIXA_INVERTIDA = "A faixa %d tem a idade final menor que a inicial!";
    private static final String NAO_ENCONTRADA = "Tabela de preço não encontrada!";
    private static final String NOME_EM_USO = "Já existe tabela de preço com este nome nesta operadora!";
    private static final String OPERADORA_INATIVA = "A operadora selecionada está inativa!";
    private static final String OPERADORA_INVALIDA = "Selecione uma operadora válida!";
    private static final String PLANO_DE_OUTRA_OPERADORA = "Todos os planos devem ser da operadora selecionada!";
    private static final String PLANO_REPETIDO = "Cada plano pode aparecer uma vez só na tabela!";
    private static final String PRIMEIRA_FAIXA = "A primeira faixa deve começar em 0 anos!";
    private static final String ULTIMA_FAIXA_FECHADA = "A última faixa deve ficar sem idade final!";
    private static final String VALORES_INCOMPLETOS = "Informe o valor de todos os planos em todas as faixas!";
    private static final String VIGENCIA_INVERTIDA = "O fim da vigência não pode ser antes do início!";

    private final OperadoraRepository operadoraRepository;
    private final PlanoRepository planoRepository;
    private final TabelaPrecoRepository tabelaPrecoRepository;

    @Transactional(readOnly = true)
    public PaginaResponse<TabelaPrecoListarResponse> listar(TabelaPrecoFilter filtro, Pageable pagina) {
        return PaginaResponse.de(
                tabelaPrecoRepository.listar(filtro.apenasAtivos(), termoDe(filtro), pagina),
                TabelaPrecoListarResponse::from);
    }

    @Transactional(readOnly = true)
    public List<PlanoDaTabelaResponse> planosDaOperadora(Long operadoraId) {
        return planoRepository.listarAtivosDaOperadora(operadoraId).stream()
                .map(PlanoDaTabelaResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public TabelaPrecoEditarResponse editar(Long id) {
        TabelaPreco tabela = tabelaPrecoRepository.buscarParaEdicao(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException(NAO_ENCONTRADA));

        Set<Long> planoIds = new LinkedHashSet<>();
        tabela.getFaixas().forEach(faixa -> planoIds.addAll(faixa.getValores().keySet()));
        List<PlanoDaTabelaResponse> planos = planoRepository.findAllById(planoIds).stream()
                .sorted(Comparator.comparing(Plano::getNome))
                .map(PlanoDaTabelaResponse::from)
                .toList();

        return TabelaPrecoEditarResponse.from(tabela, planos);
    }

    @Transactional
    public TabelaPrecoResponse criar(TabelaPrecoRequest requisicao) {
        Operadora operadora = operadoraDe(requisicao.operadoraId());
        if (!operadora.isAtivo()) {
            throw new RegraNegocioException(OPERADORA_INATIVA);
        }

        TabelaPreco tabela = TabelaPreco.builder().operadora(operadora).build();
        preencher(tabela, requisicao, null);
        return TabelaPrecoResponse.from(tabelaPrecoRepository.save(tabela));
    }

    @Transactional
    public TabelaPrecoResponse atualizar(Long id, TabelaPrecoRequest requisicao) {
        TabelaPreco tabela = tabelaPrecoRepository.buscarParaEdicao(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException(NAO_ENCONTRADA));

        if (!tabela.getOperadora().getId().equals(requisicao.operadoraId())) {
            Operadora operadora = operadoraDe(requisicao.operadoraId());
            if (!operadora.isAtivo()) {
                throw new RegraNegocioException(OPERADORA_INATIVA);
            }
            tabela.setOperadora(operadora);
        }

        preencher(tabela, requisicao, id);
        return TabelaPrecoResponse.from(tabelaPrecoRepository.save(tabela));
    }

    @Transactional
    public void excluir(Long id) {
        tabelaPrecoRepository.delete(tabelaPrecoRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException(NAO_ENCONTRADA)));
    }

    private void preencher(TabelaPreco tabela, TabelaPrecoRequest requisicao, Long id) {
        String nome = requisicao.nome().trim();
        if (tabelaPrecoRepository.contarPorNome(tabela.getOperadora().getId(), nome.toLowerCase(Locale.ROOT), id) > 0) {
            throw new RegraNegocioException(NOME_EM_USO);
        }
        if (requisicao.vigenciaFim() != null && requisicao.vigenciaFim().isBefore(requisicao.vigenciaInicio())) {
            throw new RegraNegocioException(VIGENCIA_INVERTIDA);
        }

        Set<Long> planoIds = planosValidos(requisicao.planoIds(), tabela.getOperadora().getId());
        validarFaixas(requisicao.faixas());

        tabela.setAtivo(requisicao.ativo());
        tabela.setNome(nome);
        tabela.setVigenciaFim(requisicao.vigenciaFim());
        tabela.setVigenciaInicio(requisicao.vigenciaInicio());

        List<TabelaPrecoFaixa> atuais = tabela.getFaixas();
        List<FaixaRequest> novas = requisicao.faixas();
        for (int indice = 0; indice < novas.size(); indice++) {
            TabelaPrecoFaixa faixa;
            if (indice < atuais.size()) {
                faixa = atuais.get(indice);
            } else {
                faixa = TabelaPrecoFaixa.builder().ordem(indice + 1).tabelaPreco(tabela).build();
                atuais.add(faixa);
            }
            FaixaRequest nova = novas.get(indice);
            faixa.setIdadeFinal(nova.idadeFinal());
            faixa.setIdadeInicial(nova.idadeInicial());

            Map<Long, BigDecimal> valores = valoresDe(nova, planoIds);
            faixa.getValores().keySet().retainAll(valores.keySet());
            faixa.getValores().putAll(valores);
        }
        while (atuais.size() > novas.size()) {
            atuais.remove(atuais.size() - 1);
        }
    }

    private Set<Long> planosValidos(List<Long> planoIds, Long operadoraId) {
        Set<Long> unicos = new LinkedHashSet<>(planoIds);
        if (unicos.size() != planoIds.size() || unicos.contains(null)) {
            throw new RegraNegocioException(PLANO_REPETIDO);
        }
        List<Plano> planos = planoRepository.findAllById(unicos);
        if (planos.size() != unicos.size()
                || planos.stream().anyMatch(plano -> !plano.getOperadora().getId().equals(operadoraId))) {
            throw new RegraNegocioException(PLANO_DE_OUTRA_OPERADORA);
        }
        return unicos;
    }

    private void validarFaixas(List<FaixaRequest> faixas) {
        if (faixas.getFirst().idadeInicial() != 0) {
            throw new RegraNegocioException(PRIMEIRA_FAIXA);
        }
        for (int indice = 0; indice < faixas.size(); indice++) {
            FaixaRequest faixa = faixas.get(indice);
            boolean ultima = indice == faixas.size() - 1;
            if (ultima && faixa.idadeFinal() != null) {
                throw new RegraNegocioException(ULTIMA_FAIXA_FECHADA);
            }
            if (!ultima && faixa.idadeFinal() == null) {
                throw new RegraNegocioException(FAIXA_ABERTA_NO_MEIO);
            }
            if (faixa.idadeFinal() != null && faixa.idadeFinal() < faixa.idadeInicial()) {
                throw new RegraNegocioException(FAIXA_INVERTIDA.formatted(indice + 1));
            }
            if (indice > 0) {
                int esperada = faixas.get(indice - 1).idadeFinal() + 1;
                if (faixa.idadeInicial() != esperada) {
                    throw new RegraNegocioException(FAIXA_COM_BURACO.formatted(indice + 1, esperada));
                }
            }
        }
    }

    private Map<Long, BigDecimal> valoresDe(FaixaRequest faixa, Set<Long> planoIds) {
        Map<Long, BigDecimal> valores = new HashMap<>();
        for (ValorRequest valor : faixa.valores()) {
            if (!planoIds.contains(valor.planoId()) || valores.put(valor.planoId(), escala(valor.valor())) != null) {
                throw new RegraNegocioException(VALORES_INCOMPLETOS);
            }
        }
        if (!valores.keySet().equals(planoIds)) {
            throw new RegraNegocioException(VALORES_INCOMPLETOS);
        }
        return valores;
    }

    private BigDecimal escala(BigDecimal valor) {
        return valor.setScale(2, RoundingMode.UNNECESSARY);
    }

    private Operadora operadoraDe(Long operadoraId) {
        return operadoraRepository.findById(operadoraId)
                .orElseThrow(() -> new RegraNegocioException(OPERADORA_INVALIDA));
    }

    private String termoDe(TabelaPrecoFilter filtro) {
        if (filtro.termo() == null || filtro.termo().isBlank()) {
            return null;
        }
        return filtro.termo().trim().toLowerCase(Locale.ROOT);
    }
}
