package com.hcorr.common.repository;

import com.hcorr.common.entity.TabelaComissao;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface TabelaComissaoRepository extends JpaRepository<TabelaComissao, Long> {

    @Query("select distinct t from TabelaComissao t left join fetch t.parcelas where t.id = :id")
    Optional<TabelaComissao> buscarParaEdicao(@Param("id") Long id);

    @Query("select count(t) from TabelaComissao t where lower(t.nome) = :nome and (:id is null or t.id <> :id)")
    long contarPorNome(@Param("nome") String nome, @Param("id") Long id);

    @Query("select t from TabelaComissao t where t.ativo = true order by t.nome")
    List<TabelaComissao> listarParaSelecao();

    @Query("""
            select t from TabelaComissao t
            where (:apenasAtivos = false or t.ativo = true)
              and (:termo is null or lower(t.nome) like concat('%', :termo, '%'))
            order by t.nome
            """)
    Page<TabelaComissao> listar(
            @Param("apenasAtivos") boolean apenasAtivos,
            @Param("termo") String termo,
            Pageable pagina);
}
