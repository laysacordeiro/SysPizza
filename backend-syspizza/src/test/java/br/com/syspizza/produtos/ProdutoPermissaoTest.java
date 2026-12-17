package br.com.syspizza.produtos;

import br.com.syspizza.categorias.controller.CategoriaController;
import br.com.syspizza.categorias.service.CategoriaService;
import br.com.syspizza.produtos.controller.ProdutoController;
import br.com.syspizza.produtos.service.ProdutoService;
import br.com.syspizza.security.authentication.CustomUserDetailsService;
import br.com.syspizza.security.config.SecurityConfig;
import br.com.syspizza.security.jwt.JwtService;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

// Sobe só a camada web (sem banco) para conferir quem pode chamar o quê.
@WebMvcTest({ProdutoController.class, CategoriaController.class})
@Import(SecurityConfig.class)
class ProdutoPermissaoTest {

    @Autowired
    private MockMvc mvc;

    @MockitoBean
    private ProdutoService produtoService;

    @MockitoBean
    private CategoriaService categoriaService;

    @MockitoBean
    private JwtService jwtService;

    @MockitoBean
    private CustomUserDetailsService userDetailsService;

    @ParameterizedTest
    @CsvSource({
        "ADMIN,     /api/produtos/listar,   200",
        "ADMIN,     /api/produtos/ativos,   200",
        "CAIXA,     /api/produtos/listar,   403",
        "CAIXA,     /api/produtos/ativos,   200",
        "PIZZAIOLO, /api/produtos/ativos,   403",
        "CAIXA,     /api/categorias/listar, 403",
        "CAIXA,     /api/categorias/ativas, 200",
        "PIZZAIOLO, /api/categorias/ativas, 403"
    })
    void consultaConformeOCargo(String cargo, String caminho, int esperado)
        throws Exception {

        mvc.perform(get(caminho).with(user("teste").roles(cargo)))
            .andExpect(status().is(esperado));
    }

    @ParameterizedTest
    @CsvSource({"ADMIN, 201", "CAIXA, 403", "PIZZAIOLO, 403"})
    void somenteAdminCadastra(String cargo, int esperado) throws Exception {

        mvc.perform(
            post("/api/produtos/cadastrar")
                .with(user("teste").roles(cargo))
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"categoriaId": 1, "nome": "Água", "preco": 4.00}
                    """)
        ).andExpect(status().is(esperado));
    }

    @Test
    void semLoginRecebe401() throws Exception {

        mvc.perform(get("/api/produtos/ativos"))
            .andExpect(status().isUnauthorized());
    }
}
