package br.com.syspizza.categorias.controller;

import br.com.syspizza.categorias.dto.CategoriaRequest;
import br.com.syspizza.categorias.dto.CategoriaResponse;
import br.com.syspizza.categorias.service.CategoriaService;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

// O caminho segue o padrão /api dos outros controllers.
// "/categorias" continua respondendo para não quebrar chamadas já existentes.
@RestController
@RequestMapping({"/api/categorias", "/categorias"})
@RequiredArgsConstructor
public class CategoriaController {

    private final CategoriaService categoriaService;

    @PostMapping("/cadastrar")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CategoriaResponse> criar(
            @Valid @RequestBody CategoriaRequest request) {

        CategoriaResponse resposta = categoriaService.criar(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(resposta);
    }

    // Administração: todas, ou filtradas com ?ativo=true / ?ativo=false
    @GetMapping("/listar")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<CategoriaResponse>> listar(
            @RequestParam(required = false) Boolean ativo) {

        return ResponseEntity.ok(categoriaService.listar(ativo));
    }

    // Caixa e campo de seleção do cadastro de produto: só as ativas
    @GetMapping("/ativas")
    @PreAuthorize("hasAnyRole('ADMIN', 'CAIXA')")
    public ResponseEntity<List<CategoriaResponse>> listarAtivas() {

        return ResponseEntity.ok(categoriaService.listar(true));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CategoriaResponse> buscarPorId(
            @PathVariable Long id) {

        CategoriaResponse resposta = categoriaService.buscarPorId(id);

        return ResponseEntity.ok(resposta);
    }

    @PutMapping("/atualizar/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CategoriaResponse> atualizar(
            @PathVariable Long id,
            @Valid @RequestBody CategoriaRequest request) {

        CategoriaResponse resposta =
                categoriaService.atualizar(id, request);

        return ResponseEntity.ok(resposta);
    }

    @PatchMapping("/{id}/ativar")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> ativar(@PathVariable Long id) {

        categoriaService.ativar(id);

        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/desativar")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> desativar(@PathVariable Long id) {

        categoriaService.desativar(id);

        return ResponseEntity.noContent().build();
    }
}
