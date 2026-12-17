package br.com.syspizza.mesas.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

// O número não está aqui porque é fixo
public record AtualizarMesaRequest(

    @NotNull(message = "A capacidade é obrigatória")
    @Positive(message = "A capacidade deve ser maior que zero")
    Integer capacidade

) {}
