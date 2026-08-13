package br.com.syspizza.usuario.dto;

import br.com.syspizza.usuario.entity.Cargo;
import br.com.syspizza.usuario.entity.Usuario;

import java.time.LocalDateTime;

public record UsuarioResponse(

    Long id,

    String nome,

    String telefone,

    String cpf,

    Cargo cargo,

    Boolean ativo,

    LocalDateTime createdAt,

    LocalDateTime updatedAt

) {

    public static UsuarioResponse fromEntity(Usuario usuario) {

        return new UsuarioResponse(
            usuario.getId(),
            usuario.getNome(),
            usuario.getTelefone(),
            usuario.getCpf(),
            usuario.getCargo(),
            usuario.getAtivo(),
            usuario.getCreatedAt(),
            usuario.getUpdatedAt()
        );
    }
}
