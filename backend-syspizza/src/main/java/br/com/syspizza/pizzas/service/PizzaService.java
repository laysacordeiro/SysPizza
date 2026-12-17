package br.com.syspizza.pizzas.service;

import br.com.syspizza.common.exception.BusinessException;
import br.com.syspizza.common.exception.ResourceNotFoundException;
import br.com.syspizza.pizzas.dto.PizzaRequest;
import br.com.syspizza.pizzas.dto.PizzaResponse;
import br.com.syspizza.pizzas.entity.Pizza;
import br.com.syspizza.pizzas.entity.TamanhoPizza;
import br.com.syspizza.pizzas.repository.PizzaRepository;
import br.com.syspizza.pizzas.repository.TamanhoPizzaRepository;
import br.com.syspizza.sabores.entity.Sabor;
import br.com.syspizza.sabores.repository.SaborRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class PizzaService {

    private final PizzaRepository pizzaRepository;

    private final TamanhoPizzaRepository tamanhoRepository;

    private final SaborRepository saborRepository;

    @Transactional
    public PizzaResponse criar(PizzaRequest request) {

        String nome = request.nome().trim();

        if (pizzaRepository.existsByNomeIgnoreCase(nome)) {
            throw new BusinessException(
                "Já existe uma pizza cadastrada com este nome"
            );
        }

        Pizza pizza = Pizza.builder()
            .nome(nome)
            .descricao(request.descricao())
            .preco(request.preco())
            .sabores(buscarSabores(request.saborIds()))
            .ativo(true)
            .build();

        return montarResposta(pizzaRepository.save(pizza));
    }

    @Transactional(readOnly = true)
    public List<PizzaResponse> listarTodas() {

        return montarRespostas(pizzaRepository.findAllByOrderByNome());
    }

    @Transactional(readOnly = true)
    public List<PizzaResponse> listarAtivas() {

        return montarRespostas(pizzaRepository.findByAtivoTrueOrderByNome());
    }

    @Transactional(readOnly = true)
    public PizzaResponse buscarPorId(Long id) {

        return montarResposta(buscarPizza(id));
    }

    @Transactional
    public PizzaResponse atualizar(Long id, PizzaRequest request) {

        Pizza pizza = buscarPizza(id);

        String nome = request.nome().trim();

        if (pizzaRepository.existsByNomeIgnoreCaseAndIdNot(nome, id)) {
            throw new BusinessException(
                "Já existe outra pizza cadastrada com este nome"
            );
        }

        pizza.setNome(nome);
        pizza.setDescricao(request.descricao());
        pizza.setPreco(request.preco());
        pizza.setSabores(buscarSabores(request.saborIds()));

        return montarResposta(pizzaRepository.save(pizza));
    }

    @Transactional
    public void alterarStatus(Long id, boolean ativo) {

        Pizza pizza = buscarPizza(id);

        pizza.setAtivo(ativo);

        pizzaRepository.save(pizza);
    }

    private List<PizzaResponse> montarRespostas(List<Pizza> pizzas) {

        List<TamanhoPizza> tamanhos =
            tamanhoRepository.findByAtivoTrueOrderByMultiplicadorPreco();

        return pizzas.stream()
            .map(pizza -> PizzaResponse.fromEntity(pizza, tamanhos))
            .toList();
    }

    private PizzaResponse montarResposta(Pizza pizza) {

        return montarRespostas(List.of(pizza)).getFirst();
    }

    private Pizza buscarPizza(Long id) {

        return pizzaRepository.findById(id)
            .orElseThrow(() ->
                new ResourceNotFoundException("Pizza não encontrada")
            );
    }

    private Set<Sabor> buscarSabores(Set<Long> ids) {

        List<Sabor> sabores = saborRepository.findAllById(ids);

        // Veio menos do que foi pedido: algum id não existe
        if (sabores.size() != ids.size()) {
            throw new ResourceNotFoundException("Sabor não encontrado");
        }

        return new HashSet<>(sabores);
    }
}
