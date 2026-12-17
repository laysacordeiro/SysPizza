package br.com.syspizza.categorias.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.syspizza.categorias.dto.CategoriaRequest;
import br.com.syspizza.categorias.dto.CategoriaResponse;
import br.com.syspizza.categorias.entity.Categoria;
import br.com.syspizza.categorias.repository.CategoriaRepository;
import br.com.syspizza.common.exception.BusinessException;
import br.com.syspizza.common.exception.ResourceNotFoundException;

import lombok.RequiredArgsConstructor;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CategoriaService {

    private final CategoriaRepository categoriaRepository;

    @Transactional
    public CategoriaResponse criar(CategoriaRequest request) {

        String nome = request.nome().trim();

        if (categoriaRepository.existsByNomeIgnoreCase(nome)) {
            throw new BusinessException(
                    "Já existe uma categoria cadastrada com este nome"
            );
        }

        Categoria categoria = Categoria.builder()
                .nome(nome)
                .ativo(true)
                .build();

        Categoria salvo = categoriaRepository.save(categoria);

        return CategoriaResponse.fromEntity(salvo);
    }

    // ativo = null traz todas; true ou false filtra pelo status
    @Transactional(readOnly = true)
    public List<CategoriaResponse> listar(Boolean ativo) {

        List<Categoria> categorias = ativo == null
                ? categoriaRepository.findAllByOrderByNome()
                : categoriaRepository.findByAtivoOrderByNome(ativo);

        return categorias.stream()
                .map(CategoriaResponse::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public CategoriaResponse buscarPorId(Long id) {

        Categoria categoria = buscarCategoria(id);

        return CategoriaResponse.fromEntity(categoria);
    }

    @Transactional
    public CategoriaResponse atualizar(
            Long id,
            CategoriaRequest request) {

        Categoria categoria = buscarCategoria(id);

        String nome = request.nome().trim();

        if (categoriaRepository.existsByNomeIgnoreCaseAndIdNot(nome, id)) {

            throw new BusinessException(
                    "Já existe outra categoria cadastrada com este nome"
            );
        }

        categoria.setNome(nome);

        Categoria atualizada = categoriaRepository.save(categoria);

        return CategoriaResponse.fromEntity(atualizada);
    }

    // Exclusão lógica: o registro continua no banco para preservar o histórico.
    // Os produtos não são alterados, mas somem da venda enquanto a categoria
    // estiver inativa (ver ProdutoRepository.buscarAVenda).
    @Transactional
    public void desativar(Long id) {

        alterarStatus(id, false);
    }

    @Transactional
    public void ativar(Long id) {

        alterarStatus(id, true);
    }

    private void alterarStatus(Long id, boolean ativo) {

        Categoria categoria = buscarCategoria(id);

        categoria.setAtivo(ativo);

        categoriaRepository.save(categoria);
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
