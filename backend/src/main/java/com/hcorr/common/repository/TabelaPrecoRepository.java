package com.hcorr.common.repository;

import com.hcorr.common.entity.TabelaPreco;
import com.hcorr.common.entity.TabelaPrecoFaixa;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface TabelaPrecoRepository extends JpaRepository<TabelaPreco, Long> {

    @Query("select distinct t from TabelaPreco t join fetch t.operadora left join fetch t.faixas where t.id = :id")
    Optional<TabelaPreco> buscarComFaixas(@Param("id") Long id);

    @Query("select distinct f from TabelaPrecoFaixa f left join fetch f.valores where f.tabelaPreco.id = :id")
    List<TabelaPrecoFaixa> carregarValores(@Param("id") Long id);

    default Optional<TabelaPreco> buscarParaEdicao(Long id) {
        Optional<TabelaPreco> tabela = buscarComFaixas(id);
        tabela.ifPresent(encontrada -> carregarValores(id));
        return tabela;
    }

    @Query("""
            select count(t) from TabelaPreco t
            where t.operadora.id = :operadoraId and lower(t.nome) = :nome and (:id is null or t.id <> :id)
            """)
    long contarPorNome(@Param("operadoraId") Long operadoraId, @Param("nome") String nome, @Param("id") Long id);

    @Query("select count(distinct f.tabelaPreco.id) from TabelaPrecoFaixa f join f.valores v where key(v) = :planoId")
    long contarPorPlano(@Param("planoId") Long planoId);

    @Query(value = """
            select t from TabelaPreco t join fetch t.operadora o
            where (:apenasAtivos = false or t.ativo = true)
              and (:termo is null
                   or lower(t.nome) like concat('%', :termo, '%')
                   or lower(o.nome) like concat('%', :termo, '%'))
            order by t.nome
            """,
            countQuery = """
            select count(t) from TabelaPreco t join t.operadora o
            where (:apenasAtivos = false or t.ativo = true)
              and (:termo is null
                   or lower(t.nome) like concat('%', :termo, '%')
                   or lower(o.nome) like concat('%', :termo, '%'))
            """)
    Page<TabelaPreco> listar(
            @Param("apenasAtivos") boolean apenasAtivos,
            @Param("termo") String termo,
            Pageable pagina);
}
