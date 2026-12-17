package br.com.syspizza.pizzas.entity;

import br.com.syspizza.sabores.entity.Sabor;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "pizzas")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Pizza {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String nome;

    @Column(length = 300)
    private String descricao;

    // Preço cadastrado pelo administrador para o tamanho de multiplicador 1.00
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal preco;

    // Relacionamento N:N: o JPA cuida da tabela pizza_sabores
    @ManyToMany
    @JoinTable(
        name = "pizza_sabores",
        joinColumns = @JoinColumn(name = "pizza_id"),
        inverseJoinColumns = @JoinColumn(name = "sabor_id")
    )
    @Builder.Default
    private Set<Sabor> sabores = new HashSet<>();

    @Column(nullable = false)
    @Builder.Default
    private boolean ativo = true;

    @Column(name = "criado_em", nullable = false, updatable = false)
    private LocalDateTime criadoEm;

    @Column(name = "atualizado_em", nullable = false)
    private LocalDateTime atualizadoEm;

    public BigDecimal calcularPreco(TamanhoPizza tamanho) {

        return preco
            .multiply(tamanho.getMultiplicadorPreco())
            .setScale(2, RoundingMode.HALF_UP);
    }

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
