import { expireSession, getToken } from '../auth/session.js';

export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/$/, '');

async function readError(response, fallback) {
  try {
    const body = await response.json();
    return body.erro || Object.values(body).find(value => typeof value === 'string') || fallback;
  } catch {
    return fallback;
  }
}

// auth: false é para o login, que ainda não tem token e trata o 401 como senha errada
export async function api(path, { auth = true, ...options } = {}) {
  const headers = new Headers(options.headers || {});
  headers.set('Accept', 'application/json');
  const token = auth ? getToken() : null;
  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (options.body && !(options.body instanceof FormData)) headers.set('Content-Type', 'application/json');

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, { ...options, headers });
  } catch {
    throw new Error('Não foi possível conectar ao SysPizza. Confira se o backend está ativo.');
  }

  if (response.status === 401 && auth) {
    expireSession();
    throw new Error('Sua sessão expirou. Entre novamente.');
  }
  if (response.status === 403) throw new Error('Seu perfil não tem permissão para esta ação.');
  if (!response.ok) throw new Error(await readError(response, 'Não foi possível concluir a operação.'));
  if (response.status === 204) return null;
  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

const json = (method, path, body, options) => api(path, { ...options, method, body: body === undefined ? undefined : JSON.stringify(body) });

export const get = (path) => api(path);
export const post = (path, body, options) => json('POST', path, body, options);
export const put = (path, body, options) => json('PUT', path, body, options);
export const patch = (path, body, options) => json('PATCH', path, body, options);
