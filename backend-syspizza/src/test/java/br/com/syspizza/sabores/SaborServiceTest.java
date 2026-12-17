package br.com.syspizza.sabores;

import br.com.syspizza.sabores.dto.AlterarDisponibilidadeRequest;
import br.com.syspizza.sabores.entity.Sabor;
import br.com.syspizza.sabores.repository.DisponibilidadeSaborRepository;
import br.com.syspizza.sabores.repository.SaborRepository;
import br.com.syspizza.sabores.service.SaborService;
import br.com.syspizza.temporeal.AvisoTempoReal;
import br.com.syspizza.usuario.entity.Usuario;
import br.com.syspizza.usuario.repository.UsuarioRepository;

import org.junit.jupiter.api.Test;
import org.springframework.context.ApplicationEventPublisher;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class SaborServiceTest {

    private static final String CPF = "11111111111";

    private final SaborRepository sabores = mock(SaborRepository.class);
    private final DisponibilidadeSaborRepository historico =
        mock(DisponibilidadeSaborRepository.class);
    private final UsuarioRepository usuarios = mock(UsuarioRepository.class);
    private final ApplicationEventPublisher eventos =
        mock(ApplicationEventPublisher.class);

    private final SaborService service =
        new SaborService(sabores, historico, usuarios, eventos);

    @Test
    void registraEAvisaSomenteQuandoADisponibilidadeMuda() {

        Sabor frango = Sabor.builder().id(1L).nome("Frango").build();

        when(sabores.findById(1L)).thenReturn(Optional.of(frango));
        when(usuarios.findByCpf(CPF)).thenReturn(Optional.of(new Usuario()));

        var acabou = new AlterarDisponibilidadeRequest(false, "Acabou");

        service.alterarDisponibilidade(1L, acabou, CPF);
        service.alterarDisponibilidade(1L, acabou, CPF);

        assertFalse(frango.isDisponivel());
        verify(historico, times(1)).save(any());
        verify(eventos, times(1)).publishEvent(any(AvisoTempoReal.class));
    }
}
