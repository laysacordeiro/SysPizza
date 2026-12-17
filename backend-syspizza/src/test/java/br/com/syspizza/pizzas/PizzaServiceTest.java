package br.com.syspizza.pizzas;

import br.com.syspizza.common.exception.ResourceNotFoundException;
import br.com.syspizza.pizzas.dto.PizzaRequest;
import br.com.syspizza.pizzas.dto.PizzaResponse;
import br.com.syspizza.pizzas.entity.Pizza;
import br.com.syspizza.pizzas.entity.TamanhoPizza;
import br.com.syspizza.pizzas.repository.PizzaRepository;
import br.com.syspizza.pizzas.repository.TamanhoPizzaRepository;
import br.com.syspizza.pizzas.service.PizzaService;
import br.com.syspizza.sabores.entity.Sabor;
import br.com.syspizza.sabores.repository.SaborRepository;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.List;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class PizzaServiceTest {

    private final PizzaRepository pizzas = mock(PizzaRepository.class);
    private final TamanhoPizzaRepository tamanhos = mock(TamanhoPizzaRepository.class);
    private final SaborRepository sabores = mock(SaborRepository.class);

    private final PizzaService service =
        new PizzaService(pizzas, tamanhos, sabores);

    private final Sabor calabresa = Sabor.builder().id(1L).nome("Calabresa").build();

    @Test
    void calculaOPrecoDeCadaTamanhoAPartirDoPrecoCadastrado() {

        when(sabores.findAllById(Set.of(1L))).thenReturn(List.of(calabresa));
        when(pizzas.save(any(Pizza.class)))
            .thenAnswer(chamada -> chamada.getArgument(0));
        when(tamanhos.findByAtivoTrueOrderByMultiplicadorPreco())
            .thenReturn(List.of(
                tamanho("Pequena", "0.75"),
                tamanho("Média", "1.00"),
                tamanho("Grande", "1.35")
            ));

        PizzaResponse pizza = service.criar(request(Set.of(1L)));

        // 39.90 x 0.75 = 29.925 -> 29.93 | 39.90 x 1.35 = 53.865 -> 53.87
        assertEquals(
            List.of(
                new BigDecimal("29.93"),
                new BigDecimal("39.90"),
                new BigDecimal("53.87")
            ),
            pizza.precos()
                .stream()
                .map(PizzaResponse.PrecoPorTamanho::preco)
                .toList()
        );
    }

    @Test
    void recusaSaborInexistente() {

        when(sabores.findAllById(Set.of(1L, 99L))).thenReturn(List.of(calabresa));

        assertThrows(
            ResourceNotFoundException.class,
            () -> service.criar(request(Set.of(1L, 99L)))
        );

        verify(pizzas, never()).save(any());
    }

    private TamanhoPizza tamanho(String nome, String multiplicador) {
        return TamanhoPizza.builder()
            .nome(nome)
            .quantidadeFatias(8)
            .multiplicadorPreco(new BigDecimal(multiplicador))
            .build();
    }

    private PizzaRequest request(Set<Long> saborIds) {
        return new PizzaRequest(
            "Tradicional",
            null,
            new BigDecimal("39.90"),
            saborIds
        );
    }
}
