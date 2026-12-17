package br.com.syspizza.pizzas.dto;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.util.Set;

public record PizzaRequest(

    @NotBlank(message = "O nome da pizza é obrigatório")
    @Size(max = 100, message = "O nome deve ter no máximo 100 caracteres")
    String nome,

    @Size(max = 300, message = "A descrição deve ter no máximo 300 caracteres")
    String descricao,

    @NotNull(message = "O preço é obrigatório")
    @DecimalMin(value = "0.01", message = "O preço deve ser maior que zero")
    @Digits(
        integer = 6,
        fraction = 2,
        message = "O preço deve ter no máximo 2 casas decimais"
    )
    BigDecimal preco,

    @NotEmpty(message = "Escolha pelo menos um sabor")
    Set<@NotNull(message = "Sabor inválido") Long> saborIds

) {}
