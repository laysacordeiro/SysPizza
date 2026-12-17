package br.com.syspizza.pizzas.dto;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;

public record TamanhoPizzaRequest(

    @NotBlank(message = "O nome do tamanho é obrigatório")
    @Size(max = 50, message = "O nome deve ter no máximo 50 caracteres")
    String nome,

    @NotNull(message = "A quantidade de fatias é obrigatória")
    @Positive(message = "A quantidade de fatias deve ser maior que zero")
    Integer quantidadeFatias,

    @NotNull(message = "O multiplicador de preço é obrigatório")
    @DecimalMin(value = "0.10", message = "O multiplicador mínimo é 0.10")
    @Digits(
        integer = 3,
        fraction = 2,
        message = "O multiplicador deve ter no máximo 2 casas decimais"
    )
    BigDecimal multiplicadorPreco

) {}
