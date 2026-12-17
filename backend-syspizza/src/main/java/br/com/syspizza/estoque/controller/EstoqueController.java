package br.com.syspizza.estoque.controller;

import br.com.syspizza.estoque.dto.*;
import br.com.syspizza.estoque.entity.TipoMovimentacao;
import br.com.syspizza.estoque.service.EstoqueService;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/estoque")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class EstoqueController {

    private final EstoqueService estoqueService;

    @PostMapping("/cadastrar")
    public ResponseEntity<ItemEstoqueResponse> criar(
        @Valid @RequestBody CriarItemEstoqueRequest request,
        Authentication authentication
    ) {

        return ResponseEntity
            .status(HttpStatus.CREATED)
            .body(estoqueService.criar(request, authentication.getName()));
    }

    @GetMapping("/listar")
    public ResponseEntity<List<ItemEstoqueResponse>> listar() {

        return ResponseEntity.ok(estoqueService.listar());
    }

    // Itens que chegaram no mínimo ou abaixo dele
    @GetMapping("/alertas")
    public ResponseEntity<List<ItemEstoqueResponse>> listarAlertas() {

        return ResponseEntity.ok(estoqueService.listarAlertas());
    }

    @PutMapping("/atualizar/{id}")
    public ResponseEntity<ItemEstoqueResponse> atualizar(
        @PathVariable Long id,
        @Valid @RequestBody AtualizarItemEstoqueRequest request
    ) {

        return ResponseEntity.ok(estoqueService.atualizar(id, request));
    }

    @PatchMapping("/{id}/desativar")
    public ResponseEntity<Void> desativar(@PathVariable Long id) {

        estoqueService.desativar(id);

        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/entrada")
    public ResponseEntity<ItemEstoqueResponse> entrada(
        @PathVariable Long id,
        @Valid @RequestBody MovimentacaoRequest request,
        Authentication authentication
    ) {

        return ResponseEntity.ok(
            estoqueService.movimentar(
                id,
                TipoMovimentacao.ENTRADA,
                request,
                authentication.getName()
            )
        );
    }

    @PostMapping("/{id}/saida")
    public ResponseEntity<ItemEstoqueResponse> saida(
        @PathVariable Long id,
        @Valid @RequestBody MovimentacaoRequest request,
        Authentication authentication
    ) {

        return ResponseEntity.ok(
            estoqueService.movimentar(
                id,
                TipoMovimentacao.SAIDA,
                request,
                authentication.getName()
            )
        );
    }

    @GetMapping("/{id}/movimentacoes")
    public ResponseEntity<List<MovimentacaoResponse>> listarMovimentacoes(
        @PathVariable Long id
    ) {

        return ResponseEntity.ok(estoqueService.listarMovimentacoes(id));
    }
}
