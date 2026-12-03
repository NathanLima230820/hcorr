package com.hcorr.features.autenticacao.repository;

import com.hcorr.features.autenticacao.entity.Usuario;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {

    @Query("select u from Usuario u where u.login = :login")
    Optional<Usuario> buscarPorLogin(@Param("login") String login);
}
