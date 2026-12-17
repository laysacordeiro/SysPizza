package br.com.syspizza.security.authentication;

import br.com.syspizza.security.jwt.JwtService;
import br.com.syspizza.usuario.entity.Usuario;
import br.com.syspizza.usuario.repository.UsuarioRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.security.authentication.*;
import org.springframework.security.core.Authentication;

import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AuthenticationManager authenticationManager;

    private final UsuarioRepository usuarioRepository;

    private final JwtService jwtService;

    public LoginResponse login(LoginRequest request) {

        Authentication authentication =
            authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                    request.cpf(),
                    request.senha()
                )
            );

        Usuario usuario =
            usuarioRepository
                .findByCpf(request.cpf())
                .orElseThrow();

        String token =
            jwtService.gerarToken(usuario);

        return new LoginResponse(
            token,
            usuario.getId(),
            usuario.getNome(),
            usuario.getCpf(),
            usuario.getCargo()
        );
    }
}