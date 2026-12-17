package br.com.syspizza.pizzas.repository;

import br.com.syspizza.pizzas.entity.Pizza;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PizzaRepository extends JpaRepository<Pizza, Long> {

    boolean existsByNomeIgnoreCase(String nome);

    boolean existsByNomeIgnoreCaseAndIdNot(String nome, Long id);

    // O EntityGraph traz os sabores junto, evitando uma consulta por pizza
    @EntityGraph(attributePaths = "sabores")
    List<Pizza> findAllByOrderByNome();

    @EntityGraph(attributePaths = "sabores")
    List<Pizza> findByAtivoTrueOrderByNome();
}
