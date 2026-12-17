package br.com.syspizza.mesas.dto;

import br.com.syspizza.mesas.entity.Mesa;
import br.com.syspizza.mesas.entity.StatusMesa;

public record MesaResponse(

    Long id,

    Integer numero,

    Integer capacidade,

    StatusMesa status

) {

    public static MesaResponse fromEntity(Mesa mesa) {

        return new MesaResponse(
            mesa.getId(),
            mesa.getNumero(),
            mesa.getCapacidade(),
            mesa.getStatus()
        );
    }
}
