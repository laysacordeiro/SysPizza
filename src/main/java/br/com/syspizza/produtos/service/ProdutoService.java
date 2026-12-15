package br.com.syspizza.produtos.service;

import br.com.syspizza.categorias.entity.Categoria;
import br.com.syspizza.categorias.repository.CategoriaRepository;
import br.com.syspizza.produtos.dto.ProdutoRequest;
import br.com.syspizza.produtos.dto.ProdutoResponse;
import br.com.syspizza.produtos.entity.Produto;
import br.com.syspizza.produtos.repository.ProdutoRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProdutoService {

    private final ProdutoRepository produtoRepository;
    private final CategoriaRepository categoriaRepository;


    //pega um objeto request verifica se a categoria existe no banco de dados. apos isso cria uma variavel produto para salva-lo no banco de dados, depois de salvar retorna o objeto response com o metodo fromEntity()
    public ProdutoResponse criar(ProdutoRequest request) {

        Categoria categoria = categoriaRepository
                .findById(request.categoriaId())
                .orElseThrow(() ->
                    new RuntimeException("Categoria não encontrada")
                );   //busca categoria pelo id e retorna a menssage de exeção caso não encontre

        Produto produto = Produto.builder()
                .categoria(categoria)
                .nome(request.nome())
                .descricao(request.descricao())
                .preco(request.preco())
                .ativo(true)
                .build();

        Produto produtoSalvo = produtoRepository.save(produto);

        return ProdutoResponse.fromEntity(produtoSalvo);
    }

    public List<ProdutoResponse> listarTodos() {

        return produtoRepository.findAll()
                .stream()
                .map(ProdutoResponse::fromEntity)
                .toList();
    }

    public ProdutoResponse buscarPorId(Long id) {

        Produto produto = produtoRepository.findById(id)
                .orElseThrow(() ->
                    new RuntimeException("Produto não encontrado")
                );

        return ProdutoResponse.fromEntity(produto);
    }

    public ProdutoResponse atualizar(
            Long id,
            ProdutoRequest request
    ) {

        Produto produto = produtoRepository.findById(id)
                .orElseThrow(() ->
                    new RuntimeException("Produto não encontrado")
                );

        Categoria categoria = categoriaRepository
                .findById(request.categoriaId())
                .orElseThrow(() ->
                    new RuntimeException("Categoria não encontrada")
                );

        produto.setCategoria(categoria);
        produto.setNome(request.nome());
        produto.setDescricao(request.descricao());
        produto.setPreco(request.preco());

        Produto produtoAtualizado =
                produtoRepository.save(produto);

        return ProdutoResponse.fromEntity(produtoAtualizado);
    }

    public void desativar(Long id) {

        Produto produto = produtoRepository.findById(id)
                .orElseThrow(() ->
                    new RuntimeException("Produto não encontrado")
                );

        produto.setAtivo(false);

        produtoRepository.save(produto);
    }

    public void ativar(Long id) {

        Produto produto = produtoRepository.findById(id)
                .orElseThrow(() ->
                    new RuntimeException("Produto não encontrado")
                );

        produto.setAtivo(true);

        produtoRepository.save(produto);
    }

    public List<ProdutoResponse> listarAtivos() {

        return produtoRepository.findByAtivoTrue()
                .stream()
                .map(ProdutoResponse::fromEntity)
                .toList();
    }

    public List<ProdutoResponse> listarPorCategoria(
            Long categoriaId
    ) {

        return produtoRepository
                .findByCategoriaId(categoriaId)
                .stream()
                .map(ProdutoResponse::fromEntity)
                .toList();
    }
}