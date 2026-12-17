package br.com.syspizza.temporeal;

/**
 * Aviso para as telas abertas. Os Services publicam este evento sem precisar
 * conhecer o WebSocket; quem envia é o AvisoTempoRealListener.
 */
public record AvisoTempoReal(String topico, Object conteudo) {

    public static final String SABORES = "/topic/sabores";

    public static final String ESTOQUE = "/topic/estoque";
}
