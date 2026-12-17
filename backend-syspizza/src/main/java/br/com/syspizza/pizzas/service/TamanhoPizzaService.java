package br.com.syspizza.pizzas.service;

import br.com.syspizza.common.exception.BusinessException;
import br.com.syspizza.common.exception.ResourceNotFoundException;
import br.com.syspizza.pizzas.dto.TamanhoPizzaRequest;
import br.com.syspizza.pizzas.dto.TamanhoPizzaResponse;
import br.com.syspizza.pizzas.entity.TamanhoPizza;
import br.com.syspizza.pizzas.repository.TamanhoPizzaRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TamanhoPizzaService {

    private final TamanhoPizzaRepository tamanhoRepository;

    @Transactional
    public TamanhoPizzaResponse criar(TamanhoPizzaRequest request) {

        String nome = request.nome().trim();

        if (tamanhoRepository.existsByNomeIgnoreCase(nome)) {
            throw new BusinessException(
                "Já existe um tamanho cadastrado com este nome"
            );
        }

        TamanhoPizza tamanho = TamanhoPizza.builder()
            .nome(nome)
            .quantidadeFatias(request.quantidadeFatias())
            .multiplicadorPreco(request.multiplicadorPreco())
            .ativo(true)
            .build();

        return TamanhoPizzaResponse.fromEntity(tamanhoRepository.save(tamanho));
    }

    @Transactional(readOnly = true)
    public List<TamanhoPizzaResponse> listar() {

        return tamanhoRepository.findAllByOrderByMultiplicadorPreco()
            .stream()
            .map(TamanhoPizzaResponse::fromEntity)
            .toList();
    }

    @Transactional
    public TamanhoPizzaResponse atualizar(
        Long id,
        TamanhoPizzaRequest request
    ) {

        TamanhoPizza tamanho = buscarTamanho(id);

        String nome = request.nome().trim();

        if (tamanhoRepository.existsByNomeIgnoreCaseAndIdNot(nome, id)) {
            throw new BusinessException(
                "Já existe outro tamanho cadastrado com este nome"
            );
        }

        tamanho.setNome(nome);
        tamanho.setQuantidadeFatias(request.quantidadeFatias());
        tamanho.setMultiplicadorPreco(request.multiplicadorPreco());

        return TamanhoPizzaResponse.fromEntity(tamanhoRepository.save(tamanho));
    }

    @Transactional
    public void alterarStatus(Long id, boolean ativo) {

        TamanhoPizza tamanho = buscarTamanho(id);

        tamanho.setAtivo(ativo);

        tamanhoRepository.save(tamanho);
    }

    private TamanhoPizza buscarTamanho(Long id) {

        return tamanhoRepository.findById(id)
            .orElseThrow(() ->
                new ResourceNotFoundException("Tamanho não encontrado")
            );
    }
}
