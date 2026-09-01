package br.com.syspizza.categorias.controller;

import br.com.syspizza.categorias.dto.CategoriaRequest;
import br.com.syspizza.categorias.dto.CategoriaResponse;
import br.com.syspizza.categorias.service.CategoriaService;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/categorias")
@RequiredArgsConstructor
public class CategoriaController {

    private final CategoriaService categoriaService;

    @PostMapping("/cadastrar")
    public ResponseEntity<CategoriaResponse> criar(
            @Valid @RequestBody CategoriaRequest request) {

        CategoriaResponse resposta = categoriaService.criar(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(resposta);
    }

    @GetMapping("/{id}")
    public ResponseEntity<CategoriaResponse> buscarPorId(
            @PathVariable Long id) {

        CategoriaResponse resposta = categoriaService.buscarPorId(id);

        return ResponseEntity.ok(resposta);
    }

    @PutMapping("/atualizar/{id}")
    public ResponseEntity<CategoriaResponse> atualizar(
            @PathVariable Long id,
            @Valid @RequestBody CategoriaRequest request) {

        CategoriaResponse resposta =
                categoriaService.atualizar(id, request);

        return ResponseEntity.ok(resposta);
    }
}