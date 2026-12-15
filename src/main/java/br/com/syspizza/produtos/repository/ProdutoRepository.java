package br.com.syspizza.produtos.repository;

import br.com.syspizza.produtos.entity.Produto;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProdutoRepository extends JpaRepository<Produto, Long> {

    List<Produto> findByAtivoTrue();

    List<Produto> findByCategoriaId(Long categoriaId);
}