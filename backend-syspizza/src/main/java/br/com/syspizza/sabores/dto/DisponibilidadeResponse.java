package br.com.syspizza.sabores.dto;

import br.com.syspizza.sabores.entity.DisponibilidadeSabor;

import java.time.LocalDateTime;

public record DisponibilidadeResponse(

    Long id,

    boolean disponivel,

    String motivo,

    String usuarioNome,

    LocalDateTime alteradoEm

) {

    public static DisponibilidadeResponse fromEntity(
        DisponibilidadeSabor registro
    ) {

        return new DisponibilidadeResponse(
            registro.getId(),
            registro.isDisponivel(),
            registro.getMotivo(),
            registro.getUsuario().getNome(),
            registro.getAlteradoEm()
        );
    }
}
