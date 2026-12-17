package br.com.syspizza.produtos.service;

import br.com.syspizza.categorias.entity.Categoria;
import br.com.syspizza.categorias.repository.CategoriaRepository;
import br.com.syspizza.common.exception.BusinessException;
import br.com.syspizza.common.exception.ResourceNotFoundException;
import br.com.syspizza.produtos.dto.AlterarPrecoRequest;
import br.com.syspizza.produtos.dto.ProdutoRequest;
import br.com.syspizza.produtos.dto.ProdutoResponse;
import br.com.syspizza.produtos.entity.Produto;
import br.com.syspizza.produtos.repository.ProdutoRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProdutoService {

    private final ProdutoRepository produtoRepository;
    private final CategoriaRepository categoriaRepository;


    //pega um objeto request verifica se a categoria existe e está ativa no banco de dados. apos isso cria uma variavel produto para salva-lo no banco de dados, depois de salvar retorna o objeto response com o metodo fromEntity()
    @Transactional
    public ProdutoResponse criar(ProdutoRequest request) {

        Categoria categoria = buscarCategoriaAtiva(request.categoriaId());

        String nome = request.nome().trim();

        if (produtoRepository.existsByCategoriaIdAndNomeIgnoreCase(
                categoria.getId(),
                nome)) {

            throw new BusinessException(
                "Já existe um produto com este nome nesta categoria"
            );
        }

        Produto produto = Produto.builder()
                .categoria(categoria)
                .nome(nome)
                .descricao(request.descricao())
                .preco(request.preco())
                .ativo(request.ativo() == null || request.ativo())
                .build();

        Produto produtoSalvo = produtoRepository.save(produto);

        return ProdutoResponse.fromEntity(produtoSalvo);
    }

    //usado pelo administrador: categoriaId e ativo são filtros opcionais
    @Transactional(readOnly = true)
    public List<ProdutoResponse> listar(Long categoriaId, Boolean ativo) {

        return produtoRepository.buscarComFiltros(categoriaId, ativo)
                .stream()
                .map(ProdutoResponse::fromEntity)
                .toList();
    }

    //usado pelo caixa: somente o que pode ser vendido
    @Transactional(readOnly = true)
    public List<ProdutoResponse> listarAVenda(Long categoriaId) {

        return produtoRepository.buscarAVenda(categoriaId)
                .stream()
                .map(ProdutoResponse::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public ProdutoResponse buscarPorId(Long id) {

        return ProdutoResponse.fromEntity(buscarProduto(id));
    }

    @Transactional
    public ProdutoResponse atualizar(
            Long id,
            ProdutoRequest request
    ) {

        Produto produto = buscarProduto(id);

        //só exige categoria ativa ao trocar de categoria. assim ainda da pra corrigir um produto cuja categoria foi desativada
        if (!produto.getCategoria().getId().equals(request.categoriaId())) {
            produto.setCategoria(buscarCategoriaAtiva(request.categoriaId()));
        }

        String nome = request.nome().trim();

        if (produtoRepository.existsByCategoriaIdAndNomeIgnoreCaseAndIdNot(
                request.categoriaId(),
                nome,
                id)) {

            throw new BusinessException(
                "Já existe outro produto com este nome nesta categoria"
            );
        }

        produto.setNome(nome);
        produto.setDescricao(request.descricao());
        produto.setPreco(request.preco());

        if (request.ativo() != null) {
            produto.setAtivo(request.ativo());
        }

        Produto produtoAtualizado =
                produtoRepository.save(produto);

        return ProdutoResponse.fromEntity(produtoAtualizado);
    }

    @Transactional
    public ProdutoResponse alterarPreco(
            Long id,
            AlterarPrecoRequest request
    ) {

        Produto produto = buscarProduto(id);

        produto.setPreco(request.preco());

        return ProdutoResponse.fromEntity(produtoRepository.save(produto));
    }

    @Transactional
    public void desativar(Long id) {

        Produto produto = buscarProduto(id);

        produto.setAtivo(false);

        produtoRepository.save(produto);
    }

    @Transactional
    public void ativar(Long id) {

        Produto produto = buscarProduto(id);

        produto.setAtivo(true);

        produtoRepository.save(produto);
    }

    private Produto buscarProduto(Long id) {

        return produtoRepository.findById(id)
                .orElseThrow(() ->
                    new ResourceNotFoundException("Produto não encontrado")
                );
    }

    private Categoria buscarCategoriaAtiva(Long id) {

        Categoria categoria = categoriaRepository
                .findById(id)
                .orElseThrow(() ->
                    new ResourceNotFoundException("Categoria não encontrada")
                );   //busca categoria pelo id e retorna a mensagem de exceção caso não encontre

        if (!categoria.isAtivo()) {
            throw new BusinessException("A categoria está inativa");
        }

        return categoria;
    }
}
