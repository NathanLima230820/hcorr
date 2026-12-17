package com.hcorr.common.repository;

import com.hcorr.common.entity.Plano;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface PlanoRepository extends JpaRepository<Plano, Long> {

    @Query("select count(p) from Plano p where p.codigoAns = :codigoAns and (:id is null or p.id <> :id)")
    long contarPorCodigoAns(@Param("codigoAns") String codigoAns, @Param("id") Long id);

    @Query("select count(p) from Plano p where p.operadora.id = :operadoraId")
    long contarPorOperadora(@Param("operadoraId") Long operadoraId);

    @Query("select p from Plano p where p.operadora.id = :operadoraId and p.ativo = true order by p.nome")
    List<Plano> listarAtivosDaOperadora(@Param("operadoraId") Long operadoraId);

    @Query("select p from Plano p join fetch p.operadora where p.id = :id")
    Optional<Plano> buscarParaEdicao(@Param("id") Long id);

    @Query(value = """
            select p from Plano p join fetch p.operadora o
            where (:apenasAtivos = false or p.ativo = true)
              and (:termo is null
                   or lower(p.nome) like concat('%', :termo, '%')
                   or p.codigoAns like concat('%', :termo, '%')
                   or lower(o.nome) like concat('%', :termo, '%'))
            order by p.nome
            """,
            countQuery = """
            select count(p) from Plano p join p.operadora o
            where (:apenasAtivos = false or p.ativo = true)
              and (:termo is null
                   or lower(p.nome) like concat('%', :termo, '%')
                   or p.codigoAns like concat('%', :termo, '%')
                   or lower(o.nome) like concat('%', :termo, '%'))
            """)
    Page<Plano> listar(
            @Param("apenasAtivos") boolean apenasAtivos,
            @Param("termo") String termo,
            Pageable pagina);
}
