package br.com.syspizza.pizzas.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "tamanhos_pizza")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TamanhoPizza {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 50)
    private String nome;

    @Column(name = "quantidade_fatias", nullable = false)
    private Integer quantidadeFatias;

    // 1.00 = preço cadastrado na pizza; 1.30 = 30% mais caro
    @Column(name = "multiplicador_preco", nullable = false, precision = 5, scale = 2)
    private BigDecimal multiplicadorPreco;

    @Column(nullable = false)
    @Builder.Default
    private boolean ativo = true;

    @Column(name = "criado_em", nullable = false, updatable = false)
    private LocalDateTime criadoEm;

    @Column(name = "atualizado_em", nullable = false)
    private LocalDateTime atualizadoEm;

    @PrePersist
    protected void aoCriar() {
        LocalDateTime agora = LocalDateTime.now();

        criadoEm = agora;
        atualizadoEm = agora;
    }

    @PreUpdate
    protected void aoAtualizar() {
        atualizadoEm = LocalDateTime.now();
    }
}
