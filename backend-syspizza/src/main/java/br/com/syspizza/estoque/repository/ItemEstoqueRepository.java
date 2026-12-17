package br.com.syspizza.estoque.repository;

import br.com.syspizza.estoque.entity.ItemEstoque;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface ItemEstoqueRepository extends JpaRepository<ItemEstoque, Long> {

    List<ItemEstoque> findByAtivoTrueOrderByNome();

    boolean existsByNomeIgnoreCaseAndAtivoTrue(String nome);

    boolean existsByNomeIgnoreCaseAndAtivoTrueAndIdNot(String nome, Long id);

    @Query("""
        select i from ItemEstoque i
        where i.ativo = true
          and (i.quantidade <= i.quantidadeMinima or i.quantidade = 0)
        order by i.quantidade, i.nome
        """)
    List<ItemEstoque> buscarAcabando();

    // Trava a linha até o fim da transação: se duas pessoas derem baixa no
    // mesmo item ao mesmo tempo, uma espera a outra e nenhuma baixa se perde.
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select i from ItemEstoque i where i.id = :id and i.ativo = true")
    Optional<ItemEstoque> buscarParaAlterar(Long id);
}
