package br.com.syspizza.produtos.dto;

import br.com.syspizza.produtos.entity.Produto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record ProdutoResponse(

    Long id,

    Long categoriaId,

    String categoriaNome,

    String nome,

    String descricao,

    BigDecimal preco,

    Boolean ativo,

    LocalDateTime criadoEm,

    LocalDateTime atualizadoEm

) {

    public static ProdutoResponse fromEntity(Produto produto) {

        return new ProdutoResponse(
            produto.getId(),
            produto.getCategoria().getId(),
            produto.getCategoria().getNome(),
            produto.getNome(),
            produto.getDescricao(),
            produto.getPreco(),
            produto.isAtivo(),
            produto.getCriadoEm(),
            produto.getAtualizadoEm()
        );
    }
}