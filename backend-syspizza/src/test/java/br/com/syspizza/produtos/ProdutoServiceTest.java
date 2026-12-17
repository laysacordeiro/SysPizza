package br.com.syspizza.produtos;

import br.com.syspizza.categorias.entity.Categoria;
import br.com.syspizza.categorias.repository.CategoriaRepository;
import br.com.syspizza.common.exception.BusinessException;
import br.com.syspizza.common.exception.ResourceNotFoundException;
import br.com.syspizza.produtos.dto.ProdutoRequest;
import br.com.syspizza.produtos.dto.ProdutoResponse;
import br.com.syspizza.produtos.entity.Produto;
import br.com.syspizza.produtos.repository.ProdutoRepository;
import br.com.syspizza.produtos.service.ProdutoService;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class ProdutoServiceTest {

    private final ProdutoRepository produtos = mock(ProdutoRepository.class);
    private final CategoriaRepository categorias = mock(CategoriaRepository.class);

    private final ProdutoService service = new ProdutoService(produtos, categorias);

    private final Categoria bebidas =
        Categoria.builder().id(1L).nome("Bebidas").ativo(true).build();

    private final Categoria inativa =
        Categoria.builder().id(2L).nome("Antigas").ativo(false).build();

    @BeforeEach
    void preparar() {
        when(categorias.findById(1L)).thenReturn(Optional.of(bebidas));
        when(categorias.findById(2L)).thenReturn(Optional.of(inativa));
        when(produtos.save(any(Produto.class)))
            .thenAnswer(chamada -> chamada.getArgument(0));
    }

    @Test
    void cadastraAtivoQuandoOStatusNaoEInformado() {

        ProdutoResponse resposta = service.criar(request(1L, " Água ", null));

        assertEquals("Água", resposta.nome());
        assertEquals("Bebidas", resposta.categoriaNome());
        assertTrue(resposta.ativo());
        assertFalse(service.criar(request(1L, "Suco", false)).ativo());
    }

    @Test
    void recusaCategoriaInexistenteOuInativa() {

        assertThrows(
            ResourceNotFoundException.class,
            () -> service.criar(request(99L, "Água", null))
        );
        assertThrows(
            BusinessException.class,
            () -> service.criar(request(2L, "Água", null))
        );

        verify(produtos, never()).save(any());
    }

    @Test
    void recusaNomeRepetidoNaMesmaCategoria() {

        when(produtos.existsByCategoriaIdAndNomeIgnoreCase(1L, "água"))
            .thenReturn(true);

        assertThrows(
            BusinessException.class,
            () -> service.criar(request(1L, "água", null))
        );
    }

    @Test
    void atualizaProdutoDeCategoriaInativaMasNaoMoveParaEla() {

        Produto antigo = produto(inativa);
        Produto agua = produto(bebidas);

        when(produtos.findById(10L)).thenReturn(Optional.of(antigo));
        when(produtos.findById(11L)).thenReturn(Optional.of(agua));

        assertEquals("Novo", service.atualizar(10L, request(2L, "Novo", null)).nome());

        assertThrows(
            BusinessException.class,
            () -> service.atualizar(11L, request(2L, "Novo", null))
        );
    }

    private Produto produto(Categoria categoria) {
        return Produto.builder()
            .categoria(categoria)
            .nome("Produto")
            .preco(BigDecimal.ONE)
            .build();
    }

    private ProdutoRequest request(Long categoriaId, String nome, Boolean ativo) {
        return new ProdutoRequest(
            categoriaId,
            nome,
            null,
            new BigDecimal("5.00"),
            ativo
        );
    }
}
