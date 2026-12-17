package br.com.syspizza.mesas.service;

import br.com.syspizza.common.exception.BusinessException;
import br.com.syspizza.common.exception.ResourceNotFoundException;
import br.com.syspizza.mesas.dto.AtualizarMesaRequest;
import br.com.syspizza.mesas.dto.CriarMesaRequest;
import br.com.syspizza.mesas.dto.MesaResponse;
import br.com.syspizza.mesas.entity.Mesa;
import br.com.syspizza.mesas.entity.StatusMesa;
import br.com.syspizza.mesas.repository.MesaRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class MesaService {

    private final MesaRepository mesaRepository;

    @Transactional
    public MesaResponse criar(CriarMesaRequest request) {

        if (mesaRepository.existsByNumero(request.numero())) {
            throw new BusinessException(
                "Já existe uma mesa com este número"
            );
        }

        Mesa mesa = Mesa.builder()
            .numero(request.numero())
            .capacidade(request.capacidade())
            .status(StatusMesa.LIVRE)
            .build();

        return MesaResponse.fromEntity(mesaRepository.save(mesa));
    }

    @Transactional(readOnly = true)
    public List<MesaResponse> listar() {

        return mesaRepository.findAllByOrderByNumero()
            .stream()
            .map(MesaResponse::fromEntity)
            .toList();
    }

    @Transactional
    public MesaResponse atualizar(Long id, AtualizarMesaRequest request) {

        Mesa mesa = buscarMesa(id);

        mesa.setCapacidade(request.capacidade());

        return MesaResponse.fromEntity(mesaRepository.save(mesa));
    }

    @Transactional
    public MesaResponse ocupar(Long id) {

        return mudarStatus(
            id,
            StatusMesa.LIVRE,
            StatusMesa.OCUPADA,
            "A mesa não está livre"
        );
    }

    @Transactional
    public MesaResponse liberar(Long id) {

        return mudarStatus(
            id,
            StatusMesa.OCUPADA,
            StatusMesa.LIVRE,
            "A mesa não está ocupada"
        );
    }

    @Transactional
    public MesaResponse desativar(Long id) {

        return mudarStatus(
            id,
            StatusMesa.LIVRE,
            StatusMesa.INATIVA,
            "Só é possível desativar uma mesa livre"
        );
    }

    @Transactional
    public MesaResponse ativar(Long id) {

        return mudarStatus(
            id,
            StatusMesa.INATIVA,
            StatusMesa.LIVRE,
            "A mesa já está ativa"
        );
    }

    // Só muda se a mesa estiver na situação esperada
    private MesaResponse mudarStatus(
        Long id,
        StatusMesa esperado,
        StatusMesa novo,
        String erro
    ) {

        Mesa mesa = buscarMesa(id);

        if (mesa.getStatus() != esperado) {
            throw new BusinessException(erro);
        }

        mesa.setStatus(novo);

        return MesaResponse.fromEntity(mesaRepository.save(mesa));
    }

    private Mesa buscarMesa(Long id) {

        return mesaRepository.buscarParaAlterar(id)
            .orElseThrow(() ->
                new ResourceNotFoundException("Mesa não encontrada")
            );
    }
}
