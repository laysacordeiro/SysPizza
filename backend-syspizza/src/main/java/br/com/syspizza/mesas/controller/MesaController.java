package br.com.syspizza.mesas.controller;

import br.com.syspizza.mesas.dto.AtualizarMesaRequest;
import br.com.syspizza.mesas.dto.CriarMesaRequest;
import br.com.syspizza.mesas.dto.MesaResponse;
import br.com.syspizza.mesas.service.MesaService;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/mesas")
@RequiredArgsConstructor
public class MesaController {

    private final MesaService mesaService;

    @PostMapping("/cadastrar")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<MesaResponse> criar(
        @Valid @RequestBody CriarMesaRequest request
    ) {

        return ResponseEntity
            .status(HttpStatus.CREATED)
            .body(mesaService.criar(request));
    }

    @GetMapping("/listar")
    @PreAuthorize("hasAnyRole('ADMIN', 'CAIXA')")
    public ResponseEntity<List<MesaResponse>> listar() {

        return ResponseEntity.ok(mesaService.listar());
    }

    @PutMapping("/atualizar/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<MesaResponse> atualizar(
        @PathVariable Long id,
        @Valid @RequestBody AtualizarMesaRequest request
    ) {

        return ResponseEntity.ok(mesaService.atualizar(id, request));
    }

    @PatchMapping("/{id}/ocupar")
    @PreAuthorize("hasAnyRole('ADMIN', 'CAIXA')")
    public ResponseEntity<MesaResponse> ocupar(@PathVariable Long id) {

        return ResponseEntity.ok(mesaService.ocupar(id));
    }

    @PatchMapping("/{id}/liberar")
    @PreAuthorize("hasAnyRole('ADMIN', 'CAIXA')")
    public ResponseEntity<MesaResponse> liberar(@PathVariable Long id) {

        return ResponseEntity.ok(mesaService.liberar(id));
    }

    @PatchMapping("/{id}/ativar")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<MesaResponse> ativar(@PathVariable Long id) {

        return ResponseEntity.ok(mesaService.ativar(id));
    }

    @PatchMapping("/{id}/desativar")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<MesaResponse> desativar(@PathVariable Long id) {

        return ResponseEntity.ok(mesaService.desativar(id));
    }
}
