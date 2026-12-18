import { describe, expect, it } from 'vitest';
import { isTokenValid, loadSession, saveSession } from './session.js';
import { fakeToken } from '../test/token.js';

describe('sessão', () => {
  it('aceita token dentro da validade e recusa o vencido', () => {
    expect(isTokenValid(fakeToken(Date.now() + 60_000))).toBe(true);
    expect(isTokenValid(fakeToken(Date.now() - 1_000))).toBe(false);
    expect(isTokenValid('lixo')).toBe(false);
    expect(isTokenValid(null)).toBe(false);
  });

  it('descarta a sessão guardada quando o token venceu', () => {
    saveSession(fakeToken(Date.now() - 1_000), { nome: 'Laysa', cargo: 'ADMIN' });
    expect(loadSession()).toBeNull();
    expect(localStorage.getItem('syspizza.token')).toBeNull();
  });

  it('mantém a sessão válida', () => {
    saveSession(fakeToken(Date.now() + 60_000), { nome: 'Laysa', cargo: 'ADMIN' });
    expect(loadSession()).toEqual({ nome: 'Laysa', cargo: 'ADMIN' });
  });
});
