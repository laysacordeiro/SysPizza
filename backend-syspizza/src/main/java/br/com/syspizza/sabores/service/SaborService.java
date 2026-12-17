package br.com.syspizza.sabores.service;

import br.com.syspizza.common.exception.BusinessException;
import br.com.syspizza.common.exception.ResourceNotFoundException;
import br.com.syspizza.sabores.dto.AlterarDisponibilidadeRequest;
import br.com.syspizza.sabores.dto.DisponibilidadeResponse;
import br.com.syspizza.sabores.dto.SaborRequest;
import br.com.syspizza.sabores.dto.SaborResponse;
import br.com.syspizza.sabores.entity.DisponibilidadeSabor;
import br.com.syspizza.sabores.entity.Sabor;
import br.com.syspizza.sabores.repository.DisponibilidadeSaborRepository;
import br.com.syspizza.sabores.repository.SaborRepository;
import br.com.syspizza.temporeal.AvisoTempoReal;
import br.com.syspizza.usuario.entity.Usuario;
import br.com.syspizza.usuario.repository.UsuarioRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SaborService {

    private final SaborRepository saborRepository;

    private final DisponibilidadeSaborRepository disponibilidadeRepository;

    private final UsuarioRepository usuarioRepository;

    private final ApplicationEventPublisher eventos;

    @Transactional
    public SaborResponse criar(SaborRequest request) {

        String nome = request.nome().trim();

        if (saborRepository.existsByNomeIgnoreCase(nome)) {
            throw new BusinessException(
                "Já existe um sabor cadastrado com este nome"
            );
        }

        Sabor sabor = Sabor.builder()
            .nome(nome)
            .descricao(request.descricao())
            .disponivel(true)
            .build();

        return SaborResponse.fromEntity(saborRepository.save(sabor));
    }

    @Transactional(readOnly = true)
    public List<SaborResponse> listar() {

        return saborRepository.findAllByOrderByNome()
            .stream()
            .map(SaborResponse::fromEntity)
            .toList();
    }

    @Transactional
    public SaborResponse atualizar(Long id, SaborRequest request) {

        Sabor sabor = buscarSabor(id);

        String nome = request.nome().trim();

        if (saborRepository.existsByNomeIgnoreCaseAndIdNot(nome, id)) {
            throw new BusinessException(
                "Já existe outro sabor cadastrado com este nome"
            );
        }

        sabor.setNome(nome);
        sabor.setDescricao(request.descricao());

        return SaborResponse.fromEntity(saborRepository.save(sabor));
    }

    // Muda a disponibilidade, guarda no histórico e avisa as telas abertas.
    @Transactional
    public SaborResponse alterarDisponibilidade(
        Long id,
        AlterarDisponibilidadeRequest request,
        String cpfUsuario
    ) {

        Sabor sabor = buscarSabor(id);

        // Já está como pedido: não repete histórico nem aviso
        if (sabor.isDisponivel() == request.disponivel()) {
            return SaborResponse.fromEntity(sabor);
        }

        Usuario usuario = usuarioRepository.findByCpf(cpfUsuario)
            .orElseThrow(() ->
                new ResourceNotFoundException("Usuário não encontrado")
            );

        sabor.setDisponivel(request.disponivel());
        saborRepository.save(sabor);

        disponibilidadeRepository.save(
            DisponibilidadeSabor.builder()
                .sabor(sabor)
                .usuario(usuario)
                .disponivel(request.disponivel())
                .motivo(request.motivo())
                .build()
        );

        SaborResponse resposta = SaborResponse.fromEntity(sabor);

        eventos.publishEvent(
            new AvisoTempoReal(AvisoTempoReal.SABORES, resposta)
        );

        return resposta;
    }

    @Transactional(readOnly = true)
    public List<DisponibilidadeResponse> listarHistorico(Long id) {

        buscarSabor(id);

        return disponibilidadeRepository.findTop50BySaborIdOrderByIdDesc(id)
            .stream()
            .map(DisponibilidadeResponse::fromEntity)
            .toList();
    }

    private Sabor buscarSabor(Long id) {

        return saborRepository.findById(id)
            .orElseThrow(() ->
                new ResourceNotFoundException("Sabor não encontrado")
            );
    }
}
