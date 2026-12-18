import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import PizzasPage from './PizzasPage.jsx';
import { renderWithProviders } from '../test/renderApp.jsx';

vi.mock('../api/client.js', () => ({
  get: vi.fn(path => Promise.resolve({
    '/api/pizzas/listar': [],
    '/api/sabores/listar': [{ id: 7, nome: 'Calabresa', disponivel: true }, { id: 8, nome: 'Frango', disponivel: false }],
    '/api/tamanhos-pizza/listar': [{ id: 1, nome: 'Grande', quantidadeFatias: 8, multiplicadorPreco: 1, ativo: true }],
  }[path] ?? [])),
  post: vi.fn(() => Promise.resolve({})), put: vi.fn(), patch: vi.fn(() => Promise.resolve({})),
}));

describe('Cadastrar pizza', () => {
  it('escolhe sabores sem chamar a API de disponibilidade', async () => {
    const { patch, post } = await import('../api/client.js');
    const user = userEvent.setup();
    renderWithProviders(<PizzasPage />);

    await user.click(await screen.findByRole('button', { name: /Cadastrar pizza/ }));
    const dialog = screen.getByRole('dialog', { name: 'Cadastrar pizza' });
    const calabresa = within(dialog).getByRole('button', { name: /Calabresa/ });
    await user.click(calabresa);

    expect(calabresa).toHaveAttribute('aria-pressed', 'true');
    expect(patch).not.toHaveBeenCalled();

    await user.type(within(dialog).getByLabelText('Nome'), 'Tradicional');
    await user.type(within(dialog).getByLabelText('Preço da pizza'), '39,90');
    await user.click(within(dialog).getByRole('button', { name: 'Cadastrar pizza' }));
    expect(post).toHaveBeenCalledWith('/api/pizzas/cadastrar', { nome: 'Tradicional', descricao: null, preco: 39.9, saborIds: [7] });
  });

  it('marca sabor em falta abrindo o sabor', async () => {
    const { patch, put } = await import('../api/client.js');
    put.mockResolvedValue({});
    const user = userEvent.setup();
    renderWithProviders(<PizzasPage />);
    await user.click(await screen.findByRole('button', { name: 'Calabresa' }));
    const dialog = screen.getByRole('dialog', { name: 'Editar sabor' });
    await user.click(within(dialog).getByRole('switch', { name: 'Disponível' }));
    await user.type(within(dialog).getByLabelText(/Motivo da falta/), 'Acabou');
    await user.click(within(dialog).getByRole('button', { name: 'Salvar alterações' }));
    expect(put).toHaveBeenCalledWith('/api/sabores/atualizar/7', { nome: 'Calabresa', descricao: null });
    expect(patch).toHaveBeenCalledWith('/api/sabores/7/disponibilidade', { disponivel: false, motivo: 'Acabou' });
  });
});
