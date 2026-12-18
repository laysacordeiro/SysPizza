package br.com.syspizza.security.config;

import br.com.syspizza.usuario.entity.Cargo;
import br.com.syspizza.usuario.entity.Usuario;
import br.com.syspizza.usuario.repository.UsuarioRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class AdminInitializer implements CommandLineRunner {

    private final UsuarioRepository usuarioRepository;

    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.nome}")
    private String nome;

    @Value("${app.admin.telefone}")
    private String telefone;

    @Value("${app.admin.cpf}")
    private String cpf;

    @Value("${app.admin.senha}")
    private String senha;

    @Override
    public void run(String... args) {

        boolean existeAdmin =
                usuarioRepository.existsByCargo(Cargo.ADMIN);

        if (existeAdmin) {
            System.out.println(
                    "ADMIN já cadastrado. Nenhuma alteração foi realizada."
            );

            return;
        }

        Usuario admin = Usuario.builder()
                .nome(nome)
                .telefone(telefone)
                .cpf(cpf)
                .senha(passwordEncoder.encode(senha))
                .cargo(Cargo.ADMIN)
                .ativo(true)
                .build();

        usuarioRepository.save(admin);

        System.out.println(
                "========================================"
        );

        System.out.println(
                "ADMIN inicial criado com sucesso."
        );

        System.out.println(
                "CPF: " + cpf
        );

        System.out.println(
                "========================================"
        );
    }
}