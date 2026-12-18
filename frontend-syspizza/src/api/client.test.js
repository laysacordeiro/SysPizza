import { afterEach, describe, expect, it, vi } from 'vitest';
import { get, post } from './client.js';
import { SESSION_EXPIRED_EVENT } from '../auth/session.js';

const respond = (status, body) => vi.fn().mockResolvedValue(new Response(body === undefined ? null : JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } }));

afterEach(() => vi.unstubAllGlobals());

describe('cliente da API', () => {
  it('envia o token e devolve o JSON', async () => {
    localStorage.setItem('syspizza.token', 'abc');
    const fetchMock = respond(200, [{ id: 1 }]);
    vi.stubGlobal('fetch', fetchMock);
    await expect(get('/api/mesas/listar')).resolves.toEqual([{ id: 1 }]);
    expect(fetchMock.mock.calls[0][1].headers.get('Authorization')).toBe('Bearer abc');
  });

  it('no 401 limpa a sessão e avisa o app', async () => {
    localStorage.setItem('syspizza.token', 'abc');
    vi.stubGlobal('fetch', respond(401));
    const listener = vi.fn();
    window.addEventListener(SESSION_EXPIRED_EVENT, listener);
    await expect(get('/api/mesas/listar')).rejects.toThrow('Sua sessão expirou');
    expect(listener).toHaveBeenCalledOnce();
    expect(localStorage.getItem('syspizza.token')).toBeNull();
    window.removeEventListener(SESSION_EXPIRED_EVENT, listener);
  });

  it('no login, 401 é erro de senha e não encerra sessão', async () => {
    vi.stubGlobal('fetch', respond(401, { erro: 'CPF ou senha inválidos' }));
    const listener = vi.fn();
    window.addEventListener(SESSION_EXPIRED_EVENT, listener);
    await expect(post('/api/auth/login', {}, { auth: false })).rejects.toThrow('CPF ou senha inválidos');
    expect(listener).not.toHaveBeenCalled();
    window.removeEventListener(SESSION_EXPIRED_EVENT, listener);
  });

  it('mostra a mensagem de erro do backend', async () => {
    vi.stubGlobal('fetch', respond(409, { erro: 'Já existe uma mesa com este número' }));
    await expect(post('/api/mesas/cadastrar', { numero: 1 })).rejects.toThrow('Já existe uma mesa com este número');
  });
});
