package br.com.syspizza.sabores.repository;

import br.com.syspizza.sabores.entity.DisponibilidadeSabor;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DisponibilidadeSaborRepository
        extends JpaRepository<DisponibilidadeSabor, Long> {

    @EntityGraph(attributePaths = "usuario")
    List<DisponibilidadeSabor> findTop50BySaborIdOrderByIdDesc(Long saborId);
}
