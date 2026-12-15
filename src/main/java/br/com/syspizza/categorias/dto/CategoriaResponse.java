package br.com.syspizza.categorias.dto;

import br.com.syspizza.categorias.entity.Categoria;
import java.time.LocalDateTime;

public record CategoriaResponse(

    Long id,
    String nome,
    boolean ativo,
    LocalDateTime criadoEm,
    LocalDateTime atualizadoEm

)
{
    public static CategoriaResponse fromEntity(Categoria categoria){

        return new CategoriaResponse(
            categoria.getId(),
            categoria.getNome(),
            categoria.isAtivo(),
            categoria.getCriadoEm(),
            categoria.getAtualizadoEm()
        );
    }
}
