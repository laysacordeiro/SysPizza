package br.com.syspizza.sabores.dto;

import br.com.syspizza.sabores.entity.Sabor;

public record SaborResponse(

    Long id,

    String nome,

    String descricao,

    boolean disponivel

) {

    public static SaborResponse fromEntity(Sabor sabor) {

        return new SaborResponse(
            sabor.getId(),
            sabor.getNome(),
            sabor.getDescricao(),
            sabor.isDisponivel()
        );
    }
}
