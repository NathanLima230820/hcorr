package com.hcorr.common.repository;

import com.hcorr.common.entity.VendedorComissao;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface VendedorComissaoRepository extends JpaRepository<VendedorComissao, Long> {

    @Query("select count(c) from VendedorComissao c where c.tabelaComissao.id = :tabelaComissaoId")
    long contarPorTabela(@Param("tabelaComissaoId") Long tabelaComissaoId);

    @Query("select count(c) from VendedorComissao c where c.plano.id = :planoId")
    long contarPorPlano(@Param("planoId") Long planoId);

    @Query("""
            select c from VendedorComissao c
            join fetch c.plano p
            join fetch p.operadora
            join fetch c.tabelaComissao
            where c.vendedor.id = :vendedorId
            order by p.operadora.nome, p.nome
            """)
    List<VendedorComissao> listarDoVendedor(@Param("vendedorId") Long vendedorId);
}
