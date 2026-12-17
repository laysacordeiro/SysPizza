package br.com.syspizza.produtos.controller;

import br.com.syspizza.produtos.dto.AlterarPrecoRequest;
import br.com.syspizza.produtos.dto.ProdutoRequest;
import br.com.syspizza.produtos.dto.ProdutoResponse;
import br.com.syspizza.produtos.service.ProdutoService;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/produtos")
@RequiredArgsConstructor
public class ProdutoController {

    private final ProdutoService produtoService;

    @PostMapping("/cadastrar")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ProdutoResponse> criar(
        @Valid @RequestBody ProdutoRequest request
    ) {

        return ResponseEntity
            .status(HttpStatus.CREATED)
            .body(produtoService.criar(request));
    }

    // Administração. Filtros opcionais: ?categoriaId=1&ativo=false
    @GetMapping("/listar")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<ProdutoResponse>> listar(
        @RequestParam(required = false) Long categoriaId,
        @RequestParam(required = false) Boolean ativo
    ) {

        return ResponseEntity.ok(
            produtoService.listar(categoriaId, ativo)
        );
    }

    // Caixa: produto ativo em categoria ativa. Filtro opcional: ?categoriaId=1
    @GetMapping("/ativos")
    @PreAuthorize("hasAnyRole('ADMIN', 'CAIXA')")
    public ResponseEntity<List<ProdutoResponse>> listarAtivos(
        @RequestParam(required = false) Long categoriaId
    ) {

        return ResponseEntity.ok(
            produtoService.listarAVenda(categoriaId)
        );
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ProdutoResponse> buscarPorId(
        @PathVariable Long id
    ) {

        return ResponseEntity.ok(produtoService.buscarPorId(id));
    }

    @PutMapping("/atualizar/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ProdutoResponse> atualizar(
        @PathVariable Long id,
        @Valid @RequestBody ProdutoRequest request
    ) {

        return ResponseEntity.ok(produtoService.atualizar(id, request));
    }

    @PatchMapping("/{id}/preco")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ProdutoResponse> alterarPreco(
        @PathVariable Long id,
        @Valid @RequestBody AlterarPrecoRequest request
    ) {

        return ResponseEntity.ok(produtoService.alterarPreco(id, request));
    }

    @PatchMapping("/{id}/ativar")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> ativar(@PathVariable Long id) {

        produtoService.ativar(id);

        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/desativar")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> desativar(@PathVariable Long id) {

        produtoService.desativar(id);

        return ResponseEntity.noContent().build();
    }
}
