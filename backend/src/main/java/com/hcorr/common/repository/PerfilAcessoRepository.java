package com.hcorr.common.repository;

import com.hcorr.common.entity.PerfilAcesso;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface PerfilAcessoRepository extends JpaRepository<PerfilAcesso, Long> {

    @Query("select p from PerfilAcesso p where p.administrador = true")
    Optional<PerfilAcesso> buscarAdministrador();

    @Query("select p from PerfilAcesso p where p.vendedor = true")
    Optional<PerfilAcesso> buscarVendedor();

    @Query("select p from PerfilAcesso p where p.id = :id and p.administrador = false and p.vendedor = false")
    Optional<PerfilAcesso> buscarEditavel(@Param("id") Long id);

    @Query("""
            select distinct p from PerfilAcesso p left join fetch p.permissoes
            where p.id = :id and p.administrador = false and p.vendedor = false
            """)
    Optional<PerfilAcesso> buscarParaEdicao(@Param("id") Long id);

    @Query("select count(p) from PerfilAcesso p where lower(p.nome) = :nome and (:id is null or p.id <> :id)")
    long contarPorNome(@Param("nome") String nome, @Param("id") Long id);

    @Query("""
            select p from PerfilAcesso p
            where p.ativo = true and p.administrador = false and p.vendedor = false
            order by p.nome
            """)
    List<PerfilAcesso> listarParaSelecao();

    @Query("""
            select p from PerfilAcesso p
            where p.administrador = false
              and p.vendedor = false
              and (:apenasAtivos = false or p.ativo = true)
              and (:termo is null or lower(p.nome) like concat('%', :termo, '%'))
            order by p.nome
            """)
    Page<PerfilAcesso> listar(
            @Param("apenasAtivos") boolean apenasAtivos,
            @Param("termo") String termo,
            Pageable pagina);
}
