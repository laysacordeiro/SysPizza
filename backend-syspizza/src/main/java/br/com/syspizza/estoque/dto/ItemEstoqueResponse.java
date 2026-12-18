package br.com.syspizza.estoque.dto;

import br.com.syspizza.estoque.entity.ItemEstoque;
import br.com.syspizza.estoque.entity.CategoriaEstoque;
import br.com.syspizza.estoque.entity.SituacaoEstoque;
import br.com.syspizza.estoque.entity.UnidadeMedida;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record ItemEstoqueResponse(

    Long id,

    String nome,

    CategoriaEstoque categoria,

    UnidadeMedida unidade,

    BigDecimal quantidade,

    BigDecimal quantidadeMinima,

    SituacaoEstoque situacao,

    LocalDateTime atualizadoEm

) {

    public static ItemEstoqueResponse fromEntity(ItemEstoque item) {

        return new ItemEstoqueResponse(
            item.getId(),
            item.getNome(),
            item.getCategoria(),
            item.getUnidade(),
            item.getQuantidade(),
            item.getQuantidadeMinima(),
            item.getSituacao(),
            item.getAtualizadoEm()
        );
    }
}
