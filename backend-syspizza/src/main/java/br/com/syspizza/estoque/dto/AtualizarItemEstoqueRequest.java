package br.com.syspizza.estoque.dto;

import br.com.syspizza.estoque.entity.CategoriaEstoque;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;

// A quantidade só muda por entrada ou saída, para ficar registrada no histórico.
// A unidade não muda, porque o histórico antigo perderia o sentido.
public record AtualizarItemEstoqueRequest(

    @NotBlank(message = "O nome do item é obrigatório")
    @Size(max = 100, message = "O nome deve ter no máximo 100 caracteres")
    String nome,

    // Opcional: sem categoria, o item mantém a que já tem
    CategoriaEstoque categoria,

    @NotNull(message = "A quantidade mínima é obrigatória")
    @PositiveOrZero(message = "A quantidade mínima não pode ser negativa")
    @Digits(integer = 9, fraction = 3, message = "A quantidade mínima aceita até 3 casas decimais")
    BigDecimal quantidadeMinima

) {}
