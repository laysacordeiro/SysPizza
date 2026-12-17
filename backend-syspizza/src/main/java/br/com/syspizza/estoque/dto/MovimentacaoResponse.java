package br.com.syspizza.estoque.dto;

import br.com.syspizza.estoque.entity.MovimentacaoEstoque;
import br.com.syspizza.estoque.entity.TipoMovimentacao;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record MovimentacaoResponse(

    Long id,

    TipoMovimentacao tipo,

    BigDecimal quantidade,

    BigDecimal saldo,

    String motivo,

    String usuarioNome,

    LocalDateTime criadoEm

) {

    public static MovimentacaoResponse fromEntity(
        MovimentacaoEstoque movimentacao
    ) {

        return new MovimentacaoResponse(
            movimentacao.getId(),
            movimentacao.getTipo(),
            movimentacao.getQuantidade(),
            movimentacao.getSaldo(),
            movimentacao.getMotivo(),
            movimentacao.getUsuario().getNome(),
            movimentacao.getCriadoEm()
        );
    }
}
