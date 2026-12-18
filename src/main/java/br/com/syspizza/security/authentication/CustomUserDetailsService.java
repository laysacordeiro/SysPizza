package br.com.syspizza.security.authentication;

import br.com.syspizza.usuario.entity.Usuario;
import br.com.syspizza.usuario.repository.UsuarioRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.*;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CustomUserDetailsService
        implements UserDetailsService {

    private final UsuarioRepository usuarioRepository;

    @Override
    public UserDetails loadUserByUsername(String cpf)
        throws UsernameNotFoundException {

        Usuario usuario = usuarioRepository.findByCpf(cpf)
            .orElseThrow(() ->
                new UsernameNotFoundException(
                    "Usuário não encontrado"
                )
            );

        return User.builder()
            .username(usuario.getCpf())
            .password(usuario.getSenha())
            .authorities(
                List.of(
                    new SimpleGrantedAuthority(
                        "ROLE_" + usuario.getCargo().name()
                    )
                )
            )
            .disabled(!usuario.getAtivo())
            .build();
    }
}