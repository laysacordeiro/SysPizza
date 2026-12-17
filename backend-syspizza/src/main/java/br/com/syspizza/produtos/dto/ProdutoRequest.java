package br.com.syspizza.produtos.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record ProdutoRequest(

    @NotNull(message = "A categoria é obrigatória")
    Long categoriaId,

    @NotBlank(message = "O nome do produto é obrigatório")
    @Size(
        max = 100,
        message = "O nome deve ter no máximo 100 caracteres"
    )
    String nome,

    @Size(
        max = 300,
        message = "A descrição deve ter no máximo 300 caracteres"
    )
    String descricao,

    @NotNull(message = "O preço é obrigatório")
    @DecimalMin(
        value = "0.01",
        message = "O preço deve ser maior que zero"
    ) //valor decimal minimo
    @Digits(
        integer = 8,
        fraction = 2,
        message = "O preço deve ter no máximo 2 casas decimais"
    )
    BigDecimal preco,

    // Opcional: no cadastro, sem valor, o produto nasce ativo;
    // na atualização, sem valor, o status não muda
    Boolean ativo

) {
}