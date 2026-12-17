package br.com.syspizza.sabores.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SaborRequest(

    @NotBlank(message = "O nome do sabor é obrigatório")
    @Size(max = 100, message = "O nome deve ter no máximo 100 caracteres")
    String nome,

    @Size(max = 300, message = "A descrição deve ter no máximo 300 caracteres")
    String descricao

) {}
