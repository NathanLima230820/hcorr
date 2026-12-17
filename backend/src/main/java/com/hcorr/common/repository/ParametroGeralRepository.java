package com.hcorr.common.repository;

import com.hcorr.common.entity.ParametroGeral;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface ParametroGeralRepository extends JpaRepository<ParametroGeral, Long> {

    @Query("select p from ParametroGeral p order by p.id")
    List<ParametroGeral> listarEmOrdem();

    default Optional<ParametroGeral> buscar() {
        return listarEmOrdem().stream().findFirst();
    }
}
