package com.hcorr.common.repository;

import com.hcorr.common.entity.Banco;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface BancoRepository extends JpaRepository<Banco, Long> {

    @Query("select count(b) from Banco b where b.codigo = :codigo and (:id is null or b.id <> :id)")
    long contarPorCodigo(@Param("codigo") String codigo, @Param("id") Long id);

    @Query("select b from Banco b where b.ativo = true order by b.codigo")
    List<Banco> listarParaSelecao();

    @Query("""
            select b from Banco b
            where (:apenasAtivos = false or b.ativo = true)
              and (:termo is null
                   or lower(b.nome) like concat('%', :termo, '%')
                   or b.codigo like concat('%', :termo, '%'))
            order by b.codigo
            """)
    Page<Banco> listar(
            @Param("apenasAtivos") boolean apenasAtivos,
            @Param("termo") String termo,
            Pageable pagina);
}
