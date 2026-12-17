package br.com.syspizza.security;

import br.com.syspizza.estoque.controller.EstoqueController;
import br.com.syspizza.estoque.service.EstoqueService;
import br.com.syspizza.mesas.controller.MesaController;
import br.com.syspizza.mesas.service.MesaService;
import br.com.syspizza.pizzas.controller.PizzaController;
import br.com.syspizza.pizzas.controller.TamanhoPizzaController;
import br.com.syspizza.pizzas.service.PizzaService;
import br.com.syspizza.pizzas.service.TamanhoPizzaService;
import br.com.syspizza.sabores.controller.SaborController;
import br.com.syspizza.sabores.service.SaborService;
import br.com.syspizza.security.authentication.CustomUserDetailsService;
import br.com.syspizza.security.config.SecurityConfig;
import br.com.syspizza.security.jwt.JwtService;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;

// Confere quais cargos passam pela segurança em cada rota (sem banco).
@WebMvcTest({
    PizzaController.class,
    TamanhoPizzaController.class,
    SaborController.class,
    MesaController.class,
    EstoqueController.class
})
@Import(SecurityConfig.class)
class PermissaoTest {

    @Autowired
    private MockMvc mvc;

    @MockitoBean
    private PizzaService pizzaService;

    @MockitoBean
    private TamanhoPizzaService tamanhoPizzaService;

    @MockitoBean
    private SaborService saborService;

    @MockitoBean
    private MesaService mesaService;

    @MockitoBean
    private EstoqueService estoqueService;

    @MockitoBean
    private JwtService jwtService;

    @MockitoBean
    private CustomUserDetailsService userDetailsService;

    @ParameterizedTest
    @CsvSource({
        // rota, ADMIN, CAIXA, PIZZAIOLO
        "GET,   /api/pizzas/listar,               true, false, false",
        "GET,   /api/pizzas/ativas,               true, true,  false",
        "PATCH, /api/pizzas/1/desativar,          true, false, false",
        "GET,   /api/tamanhos-pizza/listar,       true, false, false",
        "GET,   /api/sabores/listar,              true, true,  true",
        "PATCH, /api/sabores/1/disponibilidade,   true, false, true",
        "GET,   /api/sabores/1/historico,         true, false, false",
        "GET,   /api/mesas/listar,                true, true,  false",
        "PATCH, /api/mesas/1/ocupar,              true, true,  false",
        "PATCH, /api/mesas/1/desativar,           true, false, false",
        "GET,   /api/estoque/listar,              true, false, false",
        "GET,   /api/estoque/alertas,             true, false, false"
    })
    void respeitaOCargo(
        String metodo,
        String caminho,
        boolean admin,
        boolean caixa,
        boolean pizzaiolo
    ) throws Exception {

        assertEquals(admin, permite(metodo, caminho, "ADMIN"));
        assertEquals(caixa, permite(metodo, caminho, "CAIXA"));
        assertEquals(pizzaiolo, permite(metodo, caminho, "PIZZAIOLO"));
    }

    private boolean permite(String metodo, String caminho, String cargo)
        throws Exception {

        int status = mvc.perform(
            request(HttpMethod.valueOf(metodo), caminho)
                .with(user("teste").roles(cargo))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"disponivel\": false}")
        ).andReturn().getResponse().getStatus();

        if (status != 403) {
            assertEquals(2, status / 100, "Resposta inesperada: " + status);
        }

        return status != 403;
    }
}
