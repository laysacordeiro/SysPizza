package br.com.syspizza.categorias;

import br.com.syspizza.categorias.dto.CategoriaRequest;
import br.com.syspizza.categorias.entity.Categoria;
import br.com.syspizza.categorias.repository.CategoriaRepository;
import br.com.syspizza.categorias.service.CategoriaService;
import br.com.syspizza.common.exception.BusinessException;

import org.junit.jupiter.api.Test;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class CategoriaServiceTest {

    private final CategoriaRepository repository = mock(CategoriaRepository.class);

    private final CategoriaService service = new CategoriaService(repository);

    @Test
    void naoCadastraNomeRepetidoMesmoComEspacosEmVolta() {

        when(repository.existsByNomeIgnoreCase("BEBIDAS")).thenReturn(true);

        assertThrows(
            BusinessException.class,
            () -> service.criar(new CategoriaRequest(" BEBIDAS "))
        );

        verify(repository, never()).save(any());
    }

    @Test
    void desativarNaoApagaORegistro() {

        Categoria bebidas = Categoria.builder().id(1L).nome("Bebidas").build();

        when(repository.findById(1L)).thenReturn(Optional.of(bebidas));

        service.desativar(1L);

        assertFalse(bebidas.isAtivo());
        verify(repository).save(bebidas);
        verify(repository, never()).delete(any());
    }
}
