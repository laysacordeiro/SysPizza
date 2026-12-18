package br.com.syspizza.estoque;

import br.com.syspizza.common.exception.BusinessException;
import br.com.syspizza.estoque.dto.AtualizarItemEstoqueRequest;
import br.com.syspizza.estoque.dto.CriarItemEstoqueRequest;
import br.com.syspizza.estoque.dto.MovimentacaoRequest;
import br.com.syspizza.estoque.entity.CategoriaEstoque;
import br.com.syspizza.estoque.entity.ItemEstoque;
import br.com.syspizza.estoque.entity.SituacaoEstoque;
import br.com.syspizza.estoque.entity.TipoMovimentacao;
import br.com.syspizza.estoque.entity.UnidadeMedida;
import br.com.syspizza.estoque.repository.ItemEstoqueRepository;
import br.com.syspizza.estoque.repository.MovimentacaoEstoqueRepository;
import br.com.syspizza.estoque.service.EstoqueService;
import br.com.syspizza.temporeal.AvisoTempoReal;
import br.com.syspizza.usuario.entity.Usuario;
import br.com.syspizza.usuario.repository.UsuarioRepository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.context.ApplicationEventPublisher;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class EstoqueServiceTest {

    private static final String CPF = "11111111111";

    private final ItemEstoqueRepository itens = mock(ItemEstoqueRepository.class);
    private final MovimentacaoEstoqueRepository movimentacoes =
        mock(MovimentacaoEstoqueRepository.class);
    private final UsuarioRepository usuarios = mock(UsuarioRepository.class);

    private final ApplicationEventPublisher eventos =
        mock(ApplicationEventPublisher.class);

    private final EstoqueService service =
        new EstoqueService(itens, movimentacoes, usuarios, eventos);

    private final ItemEstoque farinha = ItemEstoque.builder()
        .id(1L)
        .nome("Farinha")
        .unidade(UnidadeMedida.KG)
        .quantidade(new BigDecimal("10.000"))
        .quantidadeMinima(new BigDecimal("4.000"))
        .build();

    @BeforeEach
    void preparar() {
        when(itens.buscarParaAlterar(1L)).thenReturn(Optional.of(farinha));
        when(usuarios.findByCpf(CPF)).thenReturn(Optional.of(new Usuario()));
    }

    @Test
    void sinalizaQuandoChegaNoMinimoEQuandoEsgota() {

        assertEquals(SituacaoEstoque.NORMAL, sair("5.999"));
        assertEquals(SituacaoEstoque.BAIXO, sair("0.001"));
        assertEquals(SituacaoEstoque.ESGOTADO, sair("4"));
    }

    @Test
    void avisaUmaVezAoBaixarEOutraAoEsgotar() {

        sair("1");
        verify(eventos, never()).publishEvent(any(AvisoTempoReal.class));

        sair("5");
        sair("1");
        verify(eventos, times(1)).publishEvent(any(AvisoTempoReal.class));

        sair("3");
        verify(eventos, times(2)).publishEvent(any(AvisoTempoReal.class));
    }

    @Test
    void entradaTiraOItemDoAlerta() {

        sair("8");

        assertEquals(
            SituacaoEstoque.NORMAL,
            movimentar(TipoMovimentacao.ENTRADA, "10")
        );
    }

    @Test
    void naoDeixaSairMaisDoQueTem() {

        assertThrows(BusinessException.class, () -> sair("10.001"));

        assertEquals(new BigDecimal("10.000"), farinha.getQuantidade());
        verify(movimentacoes, never()).save(any());
    }

    @Test
    void cadastraComACategoriaInformada() {

        when(itens.save(any(ItemEstoque.class))).thenAnswer(chamada -> chamada.getArgument(0));

        var resposta = service.criar(
            new CriarItemEstoqueRequest(
                "Coca-Cola 2L",
                CategoriaEstoque.BEBIDAS,
                UnidadeMedida.UNIDADE,
                new BigDecimal("12"),
                new BigDecimal("6")
            ),
            CPF
        );

        assertEquals(CategoriaEstoque.BEBIDAS, resposta.categoria());
    }

    @Test
    void trocaACategoriaSoQuandoInformada() {

        service.atualizar(1L, new AtualizarItemEstoqueRequest(
            "Farinha", CategoriaEstoque.INGREDIENTES, new BigDecimal("4")
        ));
        assertEquals(CategoriaEstoque.INGREDIENTES, farinha.getCategoria());

        service.atualizar(1L, new AtualizarItemEstoqueRequest(
            "Farinha", null, new BigDecimal("4")
        ));
        assertEquals(CategoriaEstoque.INGREDIENTES, farinha.getCategoria());
    }

    private SituacaoEstoque sair(String quantidade) {
        return movimentar(TipoMovimentacao.SAIDA, quantidade);
    }

    private SituacaoEstoque movimentar(TipoMovimentacao tipo, String quantidade) {
        return service.movimentar(
            1L,
            tipo,
            new MovimentacaoRequest(new BigDecimal(quantidade), null),
            CPF
        ).situacao();
    }
}
