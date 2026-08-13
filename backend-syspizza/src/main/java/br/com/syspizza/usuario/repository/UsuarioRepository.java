package br.com.syspizza.usuario.repository;

import br.com.syspizza.usuario.entity.Cargo;
import br.com.syspizza.usuario.entity.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {

    Optional<Usuario> findByCpf(String cpf);

    boolean existsByCpf(String cpf);

    boolean existsByCargo(Cargo cargo);

}