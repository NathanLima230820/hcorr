package com.hcorr.common.repository;

import com.hcorr.common.entity.Cliente;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ClienteRepository extends JpaRepository<Cliente, Long> {

    @Query("select count(c) from Cliente c where c.documento = :documento and (:id is null or c.id <> :id)")
    long contarPorDocumento(@Param("documento") String documento, @Param("id") Long id);

    @Query("select count(c) from Cliente c where c.vendedor.id = :vendedorId")
    long contarPorVendedor(@Param("vendedorId") Long vendedorId);

    @Query("select c from Cliente c where c.id = :id and c.vendedor.id = :vendedorId")
    Optional<Cliente> buscarDoVendedor(@Param("id") Long id, @Param("vendedorId") Long vendedorId);

    @Query("""
            select c from Cliente c
            where c.vendedor.id = :vendedorId
              and (:apenasAtivos = false or c.ativo = true)
              and (:termo is null
                   or lower(c.nome) like concat('%', :termo, '%')
                   or lower(c.nomeFantasia) like concat('%', :termo, '%')
                   or lower(c.email) like concat('%', :termo, '%')
                   or c.documento like concat('%', :termo, '%'))
            order by c.nome
            """)
    Page<Cliente> listarDoVendedor(
            @Param("vendedorId") Long vendedorId,
            @Param("apenasAtivos") boolean apenasAtivos,
            @Param("termo") String termo,
            Pageable pagina);

    @Query("""
            select c from Cliente c
            where (:apenasAtivos = false or c.ativo = true)
              and (:termo is null
                   or lower(c.nome) like concat('%', :termo, '%')
                   or lower(c.nomeFantasia) like concat('%', :termo, '%')
                   or lower(c.email) like concat('%', :termo, '%')
                   or c.documento like concat('%', :termo, '%'))
            order by c.nome
            """)
    Page<Cliente> listar(
            @Param("apenasAtivos") boolean apenasAtivos,
            @Param("termo") String termo,
            Pageable pagina);
}
