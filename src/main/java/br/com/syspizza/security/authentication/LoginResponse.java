package br.com.syspizza.security.authentication;

import br.com.syspizza.usuario.entity.Cargo;

public record LoginResponse(

    String token,

    Long id,

    String nome,

    String cpf,

    Cargo cargo

) {}
