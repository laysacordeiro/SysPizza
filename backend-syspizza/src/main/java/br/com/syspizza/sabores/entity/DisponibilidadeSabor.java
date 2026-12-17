package br.com.syspizza.sabores.entity;

import br.com.syspizza.usuario.entity.Usuario;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

// Histórico: uma linha para cada vez que um sabor ficou disponível ou indisponível.
@Entity
@Table(name = "disponibilidade_sabores")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DisponibilidadeSabor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "sabor_id", nullable = false)
    private Sabor sabor;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "usuario_id", nullable = false)
    private Usuario usuario;

    @Column(nullable = false)
    private boolean disponivel;

    @Column(length = 200)
    private String motivo;

    @Column(name = "alterado_em", nullable = false, updatable = false)
    private LocalDateTime alteradoEm;

    @PrePersist
    protected void aoCriar() {
        alteradoEm = LocalDateTime.now();
    }
}
