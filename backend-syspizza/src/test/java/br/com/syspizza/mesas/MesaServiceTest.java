package br.com.syspizza.mesas;

import br.com.syspizza.common.exception.BusinessException;
import br.com.syspizza.mesas.dto.CriarMesaRequest;
import br.com.syspizza.mesas.entity.Mesa;
import br.com.syspizza.mesas.entity.StatusMesa;
import br.com.syspizza.mesas.repository.MesaRepository;
import br.com.syspizza.mesas.service.MesaService;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class MesaServiceTest {

    private final MesaRepository mesas = mock(MesaRepository.class);

    private final MesaService service = new MesaService(mesas);

    private final Mesa mesa = Mesa.builder()
        .id(1L)
        .numero(5)
        .capacidade(4)
        .status(StatusMesa.LIVRE)
        .build();

    @BeforeEach
    void preparar() {
        when(mesas.buscarParaAlterar(1L)).thenReturn(Optional.of(mesa));
        when(mesas.save(any(Mesa.class)))
            .thenAnswer(chamada -> chamada.getArgument(0));
    }

    @Test
    void naoRepeteNumero() {

        when(mesas.existsByNumero(5)).thenReturn(true);

        assertThrows(
            BusinessException.class,
            () -> service.criar(new CriarMesaRequest(5, 4))
        );
    }

    @Test
    void mesaOcupadaNaoPodeSerOcupadaDeNovoNemDesativada() {

        assertEquals(StatusMesa.OCUPADA, service.ocupar(1L).status());

        assertThrows(BusinessException.class, () -> service.ocupar(1L));
        assertThrows(BusinessException.class, () -> service.desativar(1L));

        assertEquals(StatusMesa.LIVRE, service.liberar(1L).status());
    }

    @Test
    void mesaInativaNaoPodeSerOcupada() {

        service.desativar(1L);

        assertThrows(BusinessException.class, () -> service.ocupar(1L));
    }
}
