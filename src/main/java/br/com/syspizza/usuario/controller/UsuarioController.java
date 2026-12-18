package br.com.syspizza.usuario.controller;

import br.com.syspizza.usuario.dto.AtualizarUsuarioRequest;
import br.com.syspizza.usuario.dto.CriarUsuarioRequest;
import br.com.syspizza.usuario.dto.UsuarioResponse;
import br.com.syspizza.usuario.service.UsuarioService;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/usuarios")
@RequiredArgsConstructor
public class UsuarioController {

    private final UsuarioService usuarioService;

    @PostMapping("/criar")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UsuarioResponse> criar(
        @Valid @RequestBody CriarUsuarioRequest request
    ) {

        UsuarioResponse response =
            usuarioService.criar(request);

        return ResponseEntity
            .status(HttpStatus.CREATED)
            .body(response);
    }

    @GetMapping("/listar")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<UsuarioResponse>> listar() {

        return ResponseEntity.ok(
            usuarioService.listar()
        );
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UsuarioResponse> buscarPorId(
        @PathVariable Long id
    ) {

        return ResponseEntity.ok(
            usuarioService.buscarPorId(id)
        );
    }

    @PutMapping("/{id}/atualizar")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UsuarioResponse> atualizar(
        @PathVariable Long id,
        @Valid @RequestBody AtualizarUsuarioRequest request
    ) {

        return ResponseEntity.ok(
            usuarioService.atualizar(id, request)
        );
    }

    @PatchMapping("/{id}/desativar")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> desativar(
        @PathVariable Long id
    ) {

        usuarioService.desativar(id);

        return ResponseEntity.noContent().build();
    }
}
