package br.com.syspizza.estoque.repository;

import br.com.syspizza.estoque.entity.MovimentacaoEstoque;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MovimentacaoEstoqueRepository
        extends JpaRepository<MovimentacaoEstoque, Long> {

    @EntityGraph(attributePaths = "usuario")
    List<MovimentacaoEstoque> findTop50ByItemIdOrderByIdDesc(Long itemId);
}
