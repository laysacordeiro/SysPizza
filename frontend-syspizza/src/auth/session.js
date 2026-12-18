// Guarda e lê a sessão do navegador. O token vale até o "exp" do JWT.
const TOKEN_KEY = 'syspizza.token';
const USER_KEY = 'syspizza.user';
export const SESSION_EXPIRED_EVENT = 'syspizza:sessao-expirada';

export function readTokenExpiry(token) {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const { exp } = JSON.parse(atob(payload.padEnd(Math.ceil(payload.length / 4) * 4, '=')));
    return typeof exp === 'number' ? exp * 1000 : null;
  } catch {
    return null;
  }
}

export function isTokenValid(token, now = Date.now()) {
  if (!token) return false;
  const expiry = readTokenExpiry(token);
  return expiry !== null && expiry > now;
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

// Devolve o usuário só se o token ainda valer; senão limpa tudo
export function loadSession() {
  const token = getToken();
  if (!isTokenValid(token)) { clearSession(); return null; }
  try { return JSON.parse(localStorage.getItem(USER_KEY) || 'null'); } catch { clearSession(); return null; }
}

export function saveSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function expireSession() {
  clearSession();
  window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
}
