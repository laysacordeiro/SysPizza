package br.com.syspizza.mesas.repository;

import br.com.syspizza.mesas.entity.Mesa;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface MesaRepository extends JpaRepository<Mesa, Long> {

    boolean existsByNumero(Integer numero);

    List<Mesa> findAllByOrderByNumero();

    // Trava a linha até o fim da transação: se dois caixas tentarem ocupar
    // a mesma mesa ao mesmo tempo, só o primeiro consegue.
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select m from Mesa m where m.id = :id")
    Optional<Mesa> buscarParaAlterar(Long id);
}
