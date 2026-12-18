package br.com.syspizza.estoque.service;

import br.com.syspizza.common.exception.BusinessException;
import br.com.syspizza.common.exception.ResourceNotFoundException;
import br.com.syspizza.estoque.dto.*;
import br.com.syspizza.estoque.entity.ItemEstoque;
import br.com.syspizza.estoque.entity.MovimentacaoEstoque;
import br.com.syspizza.estoque.entity.SituacaoEstoque;
import br.com.syspizza.estoque.entity.TipoMovimentacao;
import br.com.syspizza.estoque.repository.ItemEstoqueRepository;
import br.com.syspizza.estoque.repository.MovimentacaoEstoqueRepository;
import br.com.syspizza.temporeal.AvisoTempoReal;
import br.com.syspizza.usuario.entity.Usuario;
import br.com.syspizza.usuario.repository.UsuarioRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class EstoqueService {

    private static final BigDecimal LIMITE = new BigDecimal("999999999.999");

    private final ItemEstoqueRepository itemRepository;

    private final MovimentacaoEstoqueRepository movimentacaoRepository;

    private final UsuarioRepository usuarioRepository;

    private final ApplicationEventPublisher eventos;

    @Transactional
    public ItemEstoqueResponse criar(
        CriarItemEstoqueRequest request,
        String cpfUsuario
    ) {

        String nome = request.nome().trim();

        if (itemRepository.existsByNomeIgnoreCaseAndAtivoTrue(nome)) {
            throw new BusinessException(
                "Já existe um item de estoque com este nome"
            );
        }

        ItemEstoque item = itemRepository.save(
            ItemEstoque.builder()
                .nome(nome)
                .categoria(request.categoria())
                .unidade(request.unidade())
                .quantidade(request.quantidade())
                .quantidadeMinima(request.quantidadeMinima())
                .ativo(true)
                .build()
        );

        if (item.getQuantidade().signum() > 0) {
            registrar(
                item,
                TipoMovimentacao.ENTRADA,
                item.getQuantidade(),
                "Estoque inicial",
                cpfUsuario
            );
        }

        avisarSeAcabando(SituacaoEstoque.NORMAL, item);

        return ItemEstoqueResponse.fromEntity(item);
    }

    @Transactional(readOnly = true)
    public List<ItemEstoqueResponse> listar() {

        return itemRepository.findByAtivoTrueOrderByNome()
            .stream()
            .map(ItemEstoqueResponse::fromEntity)
            .toList();
    }

    @Transactional(readOnly = true)
    public List<ItemEstoqueResponse> listarAlertas() {

        return itemRepository.buscarAcabando()
            .stream()
            .map(ItemEstoqueResponse::fromEntity)
            .toList();
    }

    @Transactional
    public ItemEstoqueResponse atualizar(
        Long id,
        AtualizarItemEstoqueRequest request
    ) {

        ItemEstoque item = buscarParaAlterar(id);

        String nome = request.nome().trim();

        if (itemRepository.existsByNomeIgnoreCaseAndAtivoTrueAndIdNot(nome, id)) {
            throw new BusinessException(
                "Já existe um item de estoque com este nome"
            );
        }

        SituacaoEstoque anterior = item.getSituacao();

        item.setNome(nome);
        if (request.categoria() != null) {
            item.setCategoria(request.categoria());
        }
        item.setQuantidadeMinima(request.quantidadeMinima());
        itemRepository.save(item);

        avisarSeAcabando(anterior, item);

        return ItemEstoqueResponse.fromEntity(item);
    }

    @Transactional
    public void desativar(Long id) {

        ItemEstoque item = buscarParaAlterar(id);

        item.setAtivo(false);

        itemRepository.save(item);
    }

    @Transactional
    public ItemEstoqueResponse movimentar(
        Long id,
        TipoMovimentacao tipo,
        MovimentacaoRequest request,
        String cpfUsuario
    ) {

        ItemEstoque item = buscarParaAlterar(id);

        BigDecimal saldo = tipo == TipoMovimentacao.ENTRADA
            ? item.getQuantidade().add(request.quantidade())
            : item.getQuantidade().subtract(request.quantidade());

        if (saldo.signum() < 0) {
            throw new BusinessException(
                "Quantidade maior que a disponível no estoque"
            );
        }

        if (saldo.compareTo(LIMITE) > 0) {
            throw new BusinessException(
                "Quantidade acima do limite permitido"
            );
        }

        SituacaoEstoque anterior = item.getSituacao();

        item.setQuantidade(saldo);
        itemRepository.save(item);

        registrar(item, tipo, request.quantidade(), request.motivo(), cpfUsuario);

        avisarSeAcabando(anterior, item);

        return ItemEstoqueResponse.fromEntity(item);
    }

    @Transactional(readOnly = true)
    public List<MovimentacaoResponse> listarMovimentacoes(Long id) {

        if (!itemRepository.existsById(id)) {
            throw new ResourceNotFoundException(
                "Item de estoque não encontrado"
            );
        }

        return movimentacaoRepository.findTop50ByItemIdOrderByIdDesc(id)
            .stream()
            .map(MovimentacaoResponse::fromEntity)
            .toList();
    }

    // Avisa o administrador uma vez ao entrar em BAIXO e outra ao ESGOTAR,
    // sem repetir a cada saída. Os enums estão em ordem: NORMAL, BAIXO, ESGOTADO.
    private void avisarSeAcabando(SituacaoEstoque anterior, ItemEstoque item) {

        if (item.getSituacao().compareTo(anterior) > 0) {
            eventos.publishEvent(
                new AvisoTempoReal(
                    AvisoTempoReal.ESTOQUE,
                    ItemEstoqueResponse.fromEntity(item)
                )
            );
        }
    }

    private void registrar(
        ItemEstoque item,
        TipoMovimentacao tipo,
        BigDecimal quantidade,
        String motivo,
        String cpfUsuario
    ) {

        Usuario usuario = usuarioRepository.findByCpf(cpfUsuario)
            .orElseThrow(() ->
                new ResourceNotFoundException("Usuário não encontrado")
            );

        movimentacaoRepository.save(
            MovimentacaoEstoque.builder()
                .item(item)
                .usuario(usuario)
                .tipo(tipo)
                .quantidade(quantidade)
                .saldo(item.getQuantidade())
                .motivo(motivo)
                .build()
        );
    }

    private ItemEstoque buscarParaAlterar(Long id) {

        return itemRepository.buscarParaAlterar(id)
            .orElseThrow(() ->
                new ResourceNotFoundException(
                    "Item de estoque não encontrado"
                )
            );
    }
}
