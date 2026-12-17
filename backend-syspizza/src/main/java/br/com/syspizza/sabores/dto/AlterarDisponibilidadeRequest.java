package br.com.syspizza.sabores.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record AlterarDisponibilidadeRequest(

    @NotNull(message = "Informe se o sabor está disponível")
    Boolean disponivel,

    @Size(max = 200, message = "O motivo deve ter no máximo 200 caracteres")
    String motivo

) {}
