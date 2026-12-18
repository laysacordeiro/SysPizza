package br.com.syspizza.usuario.dto;

import br.com.syspizza.usuario.entity.Cargo;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CriarUsuarioRequest(

    @NotBlank(message = "Nome é obrigatório")
    @Size(max = 150, message = "Nome deve possuir no máximo 150 caracteres")
    String nome,

    @NotBlank(message = "Telefone é obrigatório")
    @Size(max = 20, message = "Telefone inválido")
    String telefone,

    @NotBlank(message = "CPF é obrigatório")
    @Pattern(
        regexp = "\\d{11}",
        message = "CPF deve conter 11 números"
    )
    String cpf,

    @NotBlank(message = "Senha é obrigatória")
    @Size(min = 6, max = 100, message = "A senha deve possuir entre 6 e 100 caracteres")
    String senha,

    @NotNull(message = "Cargo é obrigatório")
    Cargo cargo

) {}
