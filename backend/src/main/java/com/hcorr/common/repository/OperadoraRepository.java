package com.hcorr.common.repository;

import com.hcorr.common.entity.Operadora;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface OperadoraRepository extends JpaRepository<Operadora, Long> {

    @Query("select count(o) from Operadora o where o.cnpj = :cnpj and (:id is null or o.id <> :id)")
    long contarPorCnpj(@Param("cnpj") String cnpj, @Param("id") Long id);

    @Query("select count(o) from Operadora o where o.codigoAns = :codigoAns and (:id is null or o.id <> :id)")
    long contarPorCodigoAns(@Param("codigoAns") String codigoAns, @Param("id") Long id);

    @Query("select o from Operadora o where o.ativo = true order by o.nome")
    List<Operadora> listarParaSelecao();

    @Query("""
            select o from Operadora o
            where (:apenasAtivos = false or o.ativo = true)
              and (:termo is null
                   or lower(o.nome) like concat('%', :termo, '%')
                   or o.cnpj like concat('%', :termo, '%')
                   or o.codigoAns like concat('%', :termo, '%'))
            order by o.nome
            """)
    Page<Operadora> listar(
            @Param("apenasAtivos") boolean apenasAtivos,
            @Param("termo") String termo,
            Pageable pagina);
}
