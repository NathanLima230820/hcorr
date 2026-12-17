package com.hcorr.common.repository;

import com.hcorr.common.entity.Usuario;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {

    @Query("select u from Usuario u where u.login = :login")
    Optional<Usuario> buscarPorLogin(@Param("login") String login);

    @Query("""
            select distinct u from Usuario u
            join fetch u.perfilAcesso p
            left join fetch p.permissoes
            where u.login = :login
            """)
    Optional<Usuario> buscarComPermissoes(@Param("login") String login);

    @Query("select u from Usuario u join fetch u.perfilAcesso where u.id = :id")
    Optional<Usuario> buscarParaEdicao(@Param("id") Long id);

    @Query("select count(u) from Usuario u where u.login = :login and (:id is null or u.id <> :id)")
    long contarPorLogin(@Param("login") String login, @Param("id") Long id);

    @Query("select count(u) from Usuario u where u.cpf = :cpf and (:id is null or u.id <> :id)")
    long contarPorCpf(@Param("cpf") String cpf, @Param("id") Long id);

    @Query("""
            select count(u) from Usuario u
            where u.ativo = true and u.perfilAcesso.vendedor = false and (:id is null or u.id <> :id)
            """)
    long contarAtivos(@Param("id") Long id);

    @Query("select count(u) from Usuario u where lower(u.login) = :login")
    long contarPorLoginSemCaixa(@Param("login") String login);

    @Query("select count(u) from Usuario u where u.perfilAcesso.id = :perfilAcessoId")
    long contarPorPerfilAcesso(@Param("perfilAcessoId") Long perfilAcessoId);

    @Query(value = """
            select u from Usuario u join fetch u.perfilAcesso
            where (:apenasAtivos = false or u.ativo = true)
              and (:termo is null
                   or lower(u.nome) like concat('%', :termo, '%')
                   or lower(u.login) like concat('%', :termo, '%')
                   or u.cpf like concat('%', :termo, '%'))
            order by u.nome
            """,
            countQuery = """
            select count(u) from Usuario u
            where (:apenasAtivos = false or u.ativo = true)
              and (:termo is null
                   or lower(u.nome) like concat('%', :termo, '%')
                   or lower(u.login) like concat('%', :termo, '%')
                   or u.cpf like concat('%', :termo, '%'))
            """)
    Page<Usuario> listar(
            @Param("apenasAtivos") boolean apenasAtivos,
            @Param("termo") String termo,
            Pageable pagina);
}
