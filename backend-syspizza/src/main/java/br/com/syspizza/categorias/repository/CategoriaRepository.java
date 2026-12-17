package br.com.syspizza.categorias.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import br.com.syspizza.categorias.entity.Categoria;

import java.util.List;

public interface CategoriaRepository extends JpaRepository<Categoria, Long> {

    boolean existsByNomeIgnoreCase(String nome);
    boolean existsByNomeIgnoreCaseAndIdNot(String nome, Long id);

    List<Categoria> findAllByOrderByNome();
    List<Categoria> findByAtivoOrderByNome(boolean ativo);
}
