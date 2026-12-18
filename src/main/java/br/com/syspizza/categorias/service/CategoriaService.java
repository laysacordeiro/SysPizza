package br.com.syspizza.categorias.service;

import org.springframework.stereotype.Service;

import br.com.syspizza.categorias.dto.CategoriaRequest;
import br.com.syspizza.categorias.dto.CategoriaResponse;
import br.com.syspizza.categorias.entity.Categoria;
import br.com.syspizza.categorias.repository.CategoriaRepository;
import br.com.syspizza.common.exception.ResourceNotFoundException;

import jakarta.transaction.Transactional;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CategoriaService {

    private final CategoriaRepository categoriaRepository;

    @Transactional
    public CategoriaResponse criar(CategoriaRequest request) {

        if (categoriaRepository.existsByNomeIgnoreCase(request.nome())) {
            throw new IllegalArgumentException(
                    "Já existe uma categoria cadastrada com este nome"
            );
        }

        Categoria categoria = Categoria.builder()
                .nome(request.nome())
                .ativo(true)
                .build();

        Categoria salvo = categoriaRepository.save(categoria);

        return CategoriaResponse.fromEntity(salvo);
    }

    @Transactional
    public CategoriaResponse buscarPorId(Long id) {

        Categoria categoria = buscarCategoria(id);

        return CategoriaResponse.fromEntity(categoria);
    }

    @Transactional
    public CategoriaResponse atualizar(
            Long id,
            CategoriaRequest request) {

        Categoria categoria = buscarCategoria(id);

        if (categoriaRepository.existsByNomeIgnoreCaseAndIdNot(
                request.nome(),
                id)) {

            throw new IllegalArgumentException(
                    "Já existe outra categoria cadastrada com este nome"
            );
        }

        categoria.setNome(request.nome());

        Categoria atualizada = categoriaRepository.save(categoria);

        return CategoriaResponse.fromEntity(atualizada);
    }

    private Categoria buscarCategoria(Long id) {

        return categoriaRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Categoria não encontrada"
                        )
                );
    }
}