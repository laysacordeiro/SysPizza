package br.com.syspizza.estoque.dto;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;

public record MovimentacaoRequest(

    @NotNull(message = "A quantidade é obrigatória")
    @Positive(message = "A quantidade deve ser maior que zero")
    @Digits(integer = 9, fraction = 3, message = "A quantidade aceita até 3 casas decimais")
    BigDecimal quantidade,

    @Size(max = 200, message = "O motivo deve ter no máximo 200 caracteres")
    String motivo

) {}
