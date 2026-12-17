package com.hcorr.common.repository;

import com.hcorr.common.entity.Vendedor;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface VendedorRepository extends JpaRepository<Vendedor, Long> {

    @Query("select count(v) from Vendedor v where v.cpf = :cpf and (:id is null or v.id <> :id)")
    long contarPorCpf(@Param("cpf") String cpf, @Param("id") Long id);

    @Query("select count(v) from Vendedor v where v.banco.id = :bancoId")
    long contarPorBanco(@Param("bancoId") Long bancoId);

    @Query("""
            select v from Vendedor v
            join fetch v.usuario
            left join fetch v.banco
            where v.id = :id
            """)
    Optional<Vendedor> buscarParaEdicao(@Param("id") Long id);

    @Query("""
            select v from Vendedor v
            join fetch v.usuario u
            left join fetch v.banco
            where u.login = :login
            """)
    Optional<Vendedor> buscarPorLogin(@Param("login") String login);

    @Query(value = """
            select v from Vendedor v join fetch v.usuario
            where (:apenasAtivos = false or v.ativo = true)
              and (:termo is null
                   or lower(v.nome) like concat('%', :termo, '%')
                   or lower(v.usuario.login) like concat('%', :termo, '%')
                   or v.cpf like concat('%', :termo, '%'))
            order by v.nome
            """,
            countQuery = """
            select count(v) from Vendedor v
            where (:apenasAtivos = false or v.ativo = true)
              and (:termo is null
                   or lower(v.nome) like concat('%', :termo, '%')
                   or lower(v.usuario.login) like concat('%', :termo, '%')
                   or v.cpf like concat('%', :termo, '%'))
            """)
    Page<Vendedor> listar(
            @Param("apenasAtivos") boolean apenasAtivos,
            @Param("termo") String termo,
            Pageable pagina);
}
