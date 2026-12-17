package br.com.syspizza.pizzas.controller;

import br.com.syspizza.pizzas.dto.TamanhoPizzaRequest;
import br.com.syspizza.pizzas.dto.TamanhoPizzaResponse;
import br.com.syspizza.pizzas.service.TamanhoPizzaService;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

// Só o ADMIN usa: o caixa já recebe os tamanhos e preços dentro de cada pizza
@RestController
@RequestMapping("/api/tamanhos-pizza")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class TamanhoPizzaController {

    private final TamanhoPizzaService tamanhoService;

    @PostMapping("/cadastrar")
    public ResponseEntity<TamanhoPizzaResponse> criar(
        @Valid @RequestBody TamanhoPizzaRequest request
    ) {

        return ResponseEntity
            .status(HttpStatus.CREATED)
            .body(tamanhoService.criar(request));
    }

    @GetMapping("/listar")
    public ResponseEntity<List<TamanhoPizzaResponse>> listar() {

        return ResponseEntity.ok(tamanhoService.listar());
    }

    @PutMapping("/atualizar/{id}")
    public ResponseEntity<TamanhoPizzaResponse> atualizar(
        @PathVariable Long id,
        @Valid @RequestBody TamanhoPizzaRequest request
    ) {

        return ResponseEntity.ok(tamanhoService.atualizar(id, request));
    }

    @PatchMapping("/{id}/ativar")
    public ResponseEntity<Void> ativar(@PathVariable Long id) {

        tamanhoService.alterarStatus(id, true);

        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/desativar")
    public ResponseEntity<Void> desativar(@PathVariable Long id) {

        tamanhoService.alterarStatus(id, false);

        return ResponseEntity.noContent().build();
    }
}
