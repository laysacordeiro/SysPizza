package br.com.syspizza.security.jwt;

import br.com.syspizza.usuario.entity.Usuario;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;

import java.nio.charset.StandardCharsets;
import java.util.Date;

@Service
public class JwtService {

    private final SecretKey secretKey;

    private final long expiration;

    public JwtService(
            @Value("${jwt.secret}") String secret,
            @Value("${jwt.expiration}") long expiration
    ) {

        this.secretKey = Keys.hmacShaKeyFor(
                secret.getBytes(StandardCharsets.UTF_8)
        );

        this.expiration = expiration;
    }

    public String gerarToken(Usuario usuario) {

        Date agora = new Date();

        Date expiracao =
                new Date(agora.getTime() + expiration);

        return Jwts.builder()
                .subject(usuario.getCpf())
                .claim("id", usuario.getId())
                .claim("nome", usuario.getNome())
                .claim("cargo", usuario.getCargo().name())
                .issuedAt(agora)
                .expiration(expiracao)
                .signWith(secretKey)
                .compact();
    }

    public String extrairCpf(String token) {

        return extrairClaims(token)
                .getSubject();
    }

    public boolean validarToken(
            String token,
            UserDetails userDetails
    ) {

        String cpf = extrairCpf(token);

        return cpf.equals(userDetails.getUsername())
                && !tokenExpirado(token);
    }

    private boolean tokenExpirado(String token) {

        return extrairClaims(token)
                .getExpiration()
                .before(new Date());
    }

    private Claims extrairClaims(String token) {

        return Jwts.parser()
                .verifyWith(secretKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}