package br.com.syspizza.pizzas.controller;

import br.com.syspizza.pizzas.dto.PizzaRequest;
import br.com.syspizza.pizzas.dto.PizzaResponse;
import br.com.syspizza.pizzas.service.PizzaService;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/pizzas")
@RequiredArgsConstructor
public class PizzaController {

    private final PizzaService pizzaService;

    @PostMapping("/cadastrar")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PizzaResponse> criar(
        @Valid @RequestBody PizzaRequest request
    ) {

        return ResponseEntity
            .status(HttpStatus.CREATED)
            .body(pizzaService.criar(request));
    }

    @GetMapping("/listar")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<PizzaResponse>> listar() {

        return ResponseEntity.ok(pizzaService.listarTodas());
    }

    // Para o caixa montar o pedido: sabores com disponibilidade e preço por tamanho
    @GetMapping("/ativas")
    @PreAuthorize("hasAnyRole('ADMIN', 'CAIXA')")
    public ResponseEntity<List<PizzaResponse>> listarAtivas() {

        return ResponseEntity.ok(pizzaService.listarAtivas());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PizzaResponse> buscarPorId(@PathVariable Long id) {

        return ResponseEntity.ok(pizzaService.buscarPorId(id));
    }

    @PutMapping("/atualizar/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PizzaResponse> atualizar(
        @PathVariable Long id,
        @Valid @RequestBody PizzaRequest request
    ) {

        return ResponseEntity.ok(pizzaService.atualizar(id, request));
    }

    @PatchMapping("/{id}/ativar")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> ativar(@PathVariable Long id) {

        pizzaService.alterarStatus(id, true);

        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/desativar")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> desativar(@PathVariable Long id) {

        pizzaService.alterarStatus(id, false);

        return ResponseEntity.noContent().build();
    }
}
