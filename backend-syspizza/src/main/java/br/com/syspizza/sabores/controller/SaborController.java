package br.com.syspizza.sabores.controller;

import br.com.syspizza.sabores.dto.AlterarDisponibilidadeRequest;
import br.com.syspizza.sabores.dto.DisponibilidadeResponse;
import br.com.syspizza.sabores.dto.SaborRequest;
import br.com.syspizza.sabores.dto.SaborResponse;
import br.com.syspizza.sabores.service.SaborService;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/sabores")
@RequiredArgsConstructor
public class SaborController {

    private final SaborService saborService;

    @PostMapping("/cadastrar")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SaborResponse> criar(
        @Valid @RequestBody SaborRequest request
    ) {

        return ResponseEntity
            .status(HttpStatus.CREATED)
            .body(saborService.criar(request));
    }

    @GetMapping("/listar")
    @PreAuthorize("hasAnyRole('ADMIN', 'CAIXA', 'PIZZAIOLO')")
    public ResponseEntity<List<SaborResponse>> listar() {

        return ResponseEntity.ok(saborService.listar());
    }

    @PutMapping("/atualizar/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SaborResponse> atualizar(
        @PathVariable Long id,
        @Valid @RequestBody SaborRequest request
    ) {

        return ResponseEntity.ok(saborService.atualizar(id, request));
    }

    // O pizzaiolo avisa que acabou (ou voltou) e o caixa recebe na hora
    @PatchMapping("/{id}/disponibilidade")
    @PreAuthorize("hasAnyRole('ADMIN', 'PIZZAIOLO')")
    public ResponseEntity<SaborResponse> alterarDisponibilidade(
        @PathVariable Long id,
        @Valid @RequestBody AlterarDisponibilidadeRequest request,
        Authentication authentication
    ) {

        return ResponseEntity.ok(
            saborService.alterarDisponibilidade(
                id,
                request,
                authentication.getName()
            )
        );
    }

    @GetMapping("/{id}/historico")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<DisponibilidadeResponse>> listarHistorico(
        @PathVariable Long id
    ) {

        return ResponseEntity.ok(saborService.listarHistorico(id));
    }
}
