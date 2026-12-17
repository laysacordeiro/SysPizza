package br.com.syspizza.sabores.repository;

import br.com.syspizza.sabores.entity.Sabor;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SaborRepository extends JpaRepository<Sabor, Long> {

    boolean existsByNomeIgnoreCase(String nome);

    boolean existsByNomeIgnoreCaseAndIdNot(String nome, Long id);

    List<Sabor> findAllByOrderByNome();
}
