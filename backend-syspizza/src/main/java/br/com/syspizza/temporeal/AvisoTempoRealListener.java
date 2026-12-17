package br.com.syspizza.temporeal;

import lombok.RequiredArgsConstructor;

import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
@RequiredArgsConstructor
public class AvisoTempoRealListener {

    private final SimpMessagingTemplate mensagens;

    // Só roda depois do commit: ninguém recebe aviso de algo que foi desfeito.
    @TransactionalEventListener
    public void enviar(AvisoTempoReal aviso) {

        mensagens.convertAndSend(aviso.topico(), aviso.conteudo());
    }
}
