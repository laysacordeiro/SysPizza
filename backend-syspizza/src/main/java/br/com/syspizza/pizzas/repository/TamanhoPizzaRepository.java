package br.com.syspizza.pizzas.repository;

import br.com.syspizza.pizzas.entity.TamanhoPizza;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TamanhoPizzaRepository
        extends JpaRepository<TamanhoPizza, Long> {

    boolean existsByNomeIgnoreCase(String nome);

    boolean existsByNomeIgnoreCaseAndIdNot(String nome, Long id);

    List<TamanhoPizza> findAllByOrderByMultiplicadorPreco();

    List<TamanhoPizza> findByAtivoTrueOrderByMultiplicadorPreco();
}
