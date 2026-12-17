package br.com.syspizza.pizzas.dto;

import br.com.syspizza.pizzas.entity.TamanhoPizza;

import java.math.BigDecimal;

public record TamanhoPizzaResponse(

    Long id,

    String nome,

    Integer quantidadeFatias,

    BigDecimal multiplicadorPreco,

    boolean ativo

) {

    public static TamanhoPizzaResponse fromEntity(TamanhoPizza tamanho) {

        return new TamanhoPizzaResponse(
            tamanho.getId(),
            tamanho.getNome(),
            tamanho.getQuantidadeFatias(),
            tamanho.getMultiplicadorPreco(),
            tamanho.isAtivo()
        );
    }
}
