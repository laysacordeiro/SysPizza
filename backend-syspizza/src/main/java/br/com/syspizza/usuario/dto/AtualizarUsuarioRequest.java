package br.com.syspizza.usuario.dto;

import br.com.syspizza.usuario.entity.Cargo;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record AtualizarUsuarioRequest(

    @NotBlank(message = "Nome é obrigatório")
    @Size(max = 150)
    String nome,

    @NotBlank(message = "Telefone é obrigatório")
    @Size(max = 20)
    String telefone,

    @NotNull(message = "Cargo é obrigatório")
    Cargo cargo,

    @NotNull(message = "Status é obrigatório")
    Boolean ativo

) {}
