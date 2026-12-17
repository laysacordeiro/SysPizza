package br.com.syspizza.pizzas.dto;

import br.com.syspizza.pizzas.entity.Pizza;
import br.com.syspizza.pizzas.entity.TamanhoPizza;
import br.com.syspizza.sabores.dto.SaborResponse;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;

public record PizzaResponse(

    Long id,

    String nome,

    String descricao,

    BigDecimal preco,

    boolean ativo,

    List<SaborResponse> sabores,

    List<PrecoPorTamanho> precos

) {

    /** Preço já calculado, para o frontend não precisar repetir a conta. */
    public record PrecoPorTamanho(

        Long tamanhoId,

        String tamanho,

        Integer quantidadeFatias,

        BigDecimal preco

    ) {}

    public static PizzaResponse fromEntity(
        Pizza pizza,
        List<TamanhoPizza> tamanhos
    ) {

        return new PizzaResponse(
            pizza.getId(),
            pizza.getNome(),
            pizza.getDescricao(),
            pizza.getPreco(),
            pizza.isAtivo(),
            pizza.getSabores()
                .stream()
                .map(SaborResponse::fromEntity)
                .sorted(Comparator.comparing(SaborResponse::nome))
                .toList(),
            tamanhos.stream()
                .map(tamanho -> new PrecoPorTamanho(
                    tamanho.getId(),
                    tamanho.getNome(),
                    tamanho.getQuantidadeFatias(),
                    pizza.calcularPreco(tamanho)
                ))
                .toList()
        );
    }
}
