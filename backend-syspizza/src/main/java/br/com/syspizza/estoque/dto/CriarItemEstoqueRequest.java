package br.com.syspizza.estoque.dto;

import br.com.syspizza.estoque.entity.UnidadeMedida;
import br.com.syspizza.estoque.entity.CategoriaEstoque;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;

public record CriarItemEstoqueRequest(

    @NotBlank(message = "O nome do item é obrigatório")
    @Size(max = 100, message = "O nome deve ter no máximo 100 caracteres")
    String nome,

    @NotNull(message = "A categoria é obrigatória")
    CategoriaEstoque categoria,

    @NotNull(message = "A unidade é obrigatória")
    UnidadeMedida unidade,

    @NotNull(message = "A quantidade é obrigatória")
    @PositiveOrZero(message = "A quantidade não pode ser negativa")
    @Digits(integer = 9, fraction = 3, message = "A quantidade aceita até 3 casas decimais")
    BigDecimal quantidade,

    @NotNull(message = "A quantidade mínima é obrigatória")
    @PositiveOrZero(message = "A quantidade mínima não pode ser negativa")
    @Digits(integer = 9, fraction = 3, message = "A quantidade mínima aceita até 3 casas decimais")
    BigDecimal quantidadeMinima

) {}
