package br.com.syspizza.produtos.repository;

import br.com.syspizza.produtos.entity.Produto;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface ProdutoRepository extends JpaRepository<Produto, Long> {

    boolean existsByCategoriaIdAndNomeIgnoreCase(Long categoriaId, String nome);

    boolean existsByCategoriaIdAndNomeIgnoreCaseAndIdNot(
        Long categoriaId,
        String nome,
        Long id
    );

    // Cada filtro é opcional: quando vem null, não restringe nada.
    // O "join fetch" traz a categoria junto, evitando uma consulta por produto.
    @Query("""
        select p from Produto p
        join fetch p.categoria c
        where (:categoriaId is null or c.id = :categoriaId)
          and (:ativo is null or p.ativo = :ativo)
        order by p.nome
        """)
    List<Produto> buscarComFiltros(Long categoriaId, Boolean ativo);

    // À venda = produto ativo em categoria ativa
    @Query("""
        select p from Produto p
        join fetch p.categoria c
        where p.ativo = true
          and c.ativo = true
          and (:categoriaId is null or c.id = :categoriaId)
        order by p.nome
        """)
    List<Produto> buscarAVenda(Long categoriaId);
}
