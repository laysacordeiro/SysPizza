package br.com.syspizza.security.jwt;

import br.com.syspizza.security.authentication.CustomUserDetailsService;
import br.com.syspizza.usuario.repository.UsuarioRepository;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import lombok.RequiredArgsConstructor;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;

import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;

import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter
        extends OncePerRequestFilter {

    private final JwtService jwtService;

    private final CustomUserDetailsService userDetailsService;

    @Override
    protected void doFilterInternal(
        HttpServletRequest request,
        HttpServletResponse response,
        FilterChain filterChain
    ) throws ServletException, IOException {

        final String authorizationHeader =
            request.getHeader("Authorization");

        if (
            authorizationHeader == null ||
            !authorizationHeader.startsWith("Bearer ")
        ) {

            filterChain.doFilter(request, response);

            return;
        }

        String token =
            authorizationHeader.substring(7);

        try {

            String cpf =
                jwtService.extrairCpf(token);

            if (
                cpf != null &&
                SecurityContextHolder
                    .getContext()
                    .getAuthentication() == null
            ) {

                UserDetails userDetails =
                    userDetailsService
                        .loadUserByUsername(cpf);

                // Funcionário desativado perde o acesso na hora,
                // mesmo com um token ainda válido.
                if (
                    userDetails.isEnabled() &&
                    jwtService.validarToken(
                        token,
                        userDetails
                    )
                ) {

                    UsernamePasswordAuthenticationToken
                        authentication =
                            new UsernamePasswordAuthenticationToken(
                                userDetails,
                                null,
                                userDetails.getAuthorities()
                            );

                    authentication.setDetails(
                        new WebAuthenticationDetailsSource()
                            .buildDetails(request)
                    );

                    SecurityContextHolder
                        .getContext()
                        .setAuthentication(authentication);
                }
            }

        } catch (Exception ignored) {
            // Token inválido.
            // A requisição continuará sem autenticação.
        }

        filterChain.doFilter(request, response);
    }
}