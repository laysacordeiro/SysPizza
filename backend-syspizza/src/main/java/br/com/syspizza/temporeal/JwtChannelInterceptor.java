package br.com.syspizza.temporeal;

import br.com.syspizza.security.authentication.CustomUserDetailsService;
import br.com.syspizza.security.jwt.JwtService;

import lombok.RequiredArgsConstructor;

import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.MessageDeliveryException;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;

import java.util.Map;
import java.util.Set;

/**
 * Segurança do WebSocket. O navegador não consegue mandar o cabeçalho
 * Authorization ao abrir a conexão, por isso o token vem na mensagem CONNECT.
 */
@Component
@RequiredArgsConstructor
public class JwtChannelInterceptor implements ChannelInterceptor {

    // Quem pode assinar cada tópico. O que não está aqui é recusado.
    private static final Map<String, Set<String>> CARGOS_POR_TOPICO = Map.of(
        AvisoTempoReal.SABORES,
        Set.of("ROLE_ADMIN", "ROLE_CAIXA", "ROLE_PIZZAIOLO"),
        AvisoTempoReal.ESTOQUE,
        Set.of("ROLE_ADMIN")
    );

    private final JwtService jwtService;

    private final CustomUserDetailsService userDetailsService;

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {

        StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(
            message,
            StompHeaderAccessor.class
        );

        if (accessor == null || accessor.getCommand() == null) {
            return message;
        }

        switch (accessor.getCommand()) {
            case CONNECT, STOMP -> accessor.setUser(
                autenticar(accessor.getFirstNativeHeader("Authorization"))
            );
            case SUBSCRIBE -> verificarCargo(accessor);
            // As telas só recebem avisos; alterações passam pela API
            case SEND -> throw new MessageDeliveryException(
                "Envio não permitido"
            );
            default -> { }
        }

        return message;
    }

    private Authentication autenticar(String cabecalho) {

        if (cabecalho != null && cabecalho.startsWith("Bearer ")) {

            try {

                String token = cabecalho.substring(7);

                UserDetails usuario = userDetailsService.loadUserByUsername(
                    jwtService.extrairCpf(token)
                );

                if (
                    usuario.isEnabled() &&
                    jwtService.validarToken(token, usuario)
                ) {
                    return new UsernamePasswordAuthenticationToken(
                        usuario,
                        null,
                        usuario.getAuthorities()
                    );
                }

            } catch (RuntimeException ignored) {
                // Token inválido ou vencido: recusado logo abaixo
            }
        }

        throw new MessageDeliveryException("Login necessário");
    }

    private void verificarCargo(StompHeaderAccessor accessor) {

        Set<String> cargos = CARGOS_POR_TOPICO.getOrDefault(
            String.valueOf(accessor.getDestination()),
            Set.of()
        );

        boolean permitido =
            accessor.getUser() instanceof Authentication usuario &&
            usuario.getAuthorities()
                .stream()
                .anyMatch(cargo -> cargos.contains(cargo.getAuthority()));

        if (!permitido) {
            throw new MessageDeliveryException(
                "Sem permissão para este tópico"
            );
        }
    }
}
