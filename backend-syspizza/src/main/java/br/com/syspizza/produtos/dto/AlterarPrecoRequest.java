package br.com.syspizza.produtos.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record AlterarPrecoRequest(

    @NotNull(message = "O preço é obrigatório")
    @DecimalMin(
        value = "0.01",
        message = "O preço deve ser maior que zero"
    )
    @Digits(
        integer = 8,
        fraction = 2,
        message = "O preço deve ter no máximo 2 casas decimais"
    )
    BigDecimal preco

) {
}
