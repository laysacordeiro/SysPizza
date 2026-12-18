package br.com.syspizza.usuario.service;

import br.com.syspizza.common.exception.BusinessException;
import br.com.syspizza.common.exception.ResourceNotFoundException;
import br.com.syspizza.usuario.dto.AtualizarUsuarioRequest;
import br.com.syspizza.usuario.dto.CriarUsuarioRequest;
import br.com.syspizza.usuario.dto.UsuarioResponse;
import br.com.syspizza.usuario.entity.Usuario;
import br.com.syspizza.usuario.repository.UsuarioRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;

    private final PasswordEncoder passwordEncoder;

    @Transactional
    public UsuarioResponse criar(CriarUsuarioRequest request) {

        if (usuarioRepository.existsByCpf(request.cpf())) {
            throw new BusinessException(
                "Já existe um usuário cadastrado com este CPF"
            );
        }

        Usuario usuario = Usuario.builder()
            .nome(request.nome())
            .telefone(request.telefone())
            .cpf(request.cpf())
            .senha(passwordEncoder.encode(request.senha()))
            .cargo(request.cargo())
            .ativo(true)
            .build();

        Usuario salvo = usuarioRepository.save(usuario);

        return UsuarioResponse.fromEntity(salvo);
    }

    @Transactional(readOnly = true)
    public List<UsuarioResponse> listar() {

        return usuarioRepository.findAll()
            .stream()
            .map(UsuarioResponse::fromEntity)
            .toList();
    }

    @Transactional(readOnly = true)
    public UsuarioResponse buscarPorId(Long id) {

        Usuario usuario = buscarUsuario(id);

        return UsuarioResponse.fromEntity(usuario);
    }

    @Transactional
    public UsuarioResponse atualizar(
        Long id,
        AtualizarUsuarioRequest request
    ) {

        Usuario usuario = buscarUsuario(id);

        usuario.setNome(request.nome());
        usuario.setTelefone(request.telefone());
        usuario.setCargo(request.cargo());
        usuario.setAtivo(request.ativo());

        Usuario atualizado = usuarioRepository.save(usuario);

        return UsuarioResponse.fromEntity(atualizado);
    }

    @Transactional
    public void desativar(Long id) {

        Usuario usuario = buscarUsuario(id);

        usuario.setAtivo(false);

        usuarioRepository.save(usuario);
    }

    private Usuario buscarUsuario(Long id) {

        return usuarioRepository.findById(id)
            .orElseThrow(() ->
                new ResourceNotFoundException(
                    "Usuário não encontrado"
                )
            );
    }
}
