import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { AppRoutes } from './App.jsx';
import { renderWithProviders } from './test/renderApp.jsx';
import { saveSession } from './auth/session.js';
import { fakeToken } from './test/token.js';

vi.mock('./realtime/useRealtime.js', () => ({ useRealtime: () => false }));
vi.mock('./api/client.js', () => ({ get: vi.fn(() => Promise.resolve([])), post: vi.fn(), put: vi.fn(), patch: vi.fn(), API_URL: '' }));

describe('rotas', () => {
  it('manda para o login quem não entrou', async () => {
    renderWithProviders(<AppRoutes />, { route: '/admin/estoque' });
    expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeInTheDocument();
  });

  it('abre a página pela URL e marca o menu', async () => {
    saveSession(fakeToken(Date.now() + 60_000), { nome: 'Laysa', cargo: 'ADMIN' });
    renderWithProviders(<AppRoutes />, { route: '/admin/estoque' });
    const link = await screen.findByRole('link', { name: /Estoque/ });
    expect(link).toHaveAttribute('aria-current', 'page');
  });

  it('não deixa o caixa entrar na administração', async () => {
    saveSession(fakeToken(Date.now() + 60_000), { nome: 'Rui', cargo: 'CAIXA' });
    renderWithProviders(<AppRoutes />, { route: '/admin' });
    expect(await screen.findByText(/Olá, Rui/)).toBeInTheDocument();
  });

  it('volta ao login se o token salvo venceu', async () => {
    saveSession(fakeToken(Date.now() - 1_000), { nome: 'Laysa', cargo: 'ADMIN' });
    renderWithProviders(<AppRoutes />, { route: '/admin' });
    expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeInTheDocument();
  });
});

describe('login', () => {
  it('depois de entrar, abre a página que a pessoa tentou acessar', async () => {
    const { post } = await import('./api/client.js');
    post.mockResolvedValue({ token: fakeToken(Date.now() + 60_000), id: 1, nome: 'Laysa', cpf: '99999999999', cargo: 'ADMIN' });
    const { default: userEvent } = await import('@testing-library/user-event');
    const user = userEvent.setup();
    renderWithProviders(<AppRoutes />, { route: '/admin/mesas' });
    await user.type(await screen.findByLabelText('CPF'), '99999999999');
    await user.type(screen.getByLabelText('Senha'), 'teste123');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(await screen.findByRole('link', { name: /Mesas/ })).toHaveAttribute('aria-current', 'page');
  });
});
