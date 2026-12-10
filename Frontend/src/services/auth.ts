import { http, setAccessToken, refreshAccessToken } from './http';
import type { PublicUser, AuthTokens } from '../types';

interface AuthResponse {
  user: PublicUser;
  tokens: AuthTokens;
}

/**
 * Camada de autenticação do Games-Hub.
 * - access token vive apenas em memória (ver http.ts)
 * - refresh em `localStorage.gh_refresh` (o backend o armazena hashado, com rotação)
 */
export const authApi = {
  register: (input: {
    username: string;
    displayName?: string;
    email: string;
    password: string;
  }) => http.post<unknown, AuthResponse>('/api/v1/auth/register', input).then((r) => r.data),

  login: (input: { email: string; password: string }) =>
    http.post<unknown, AuthResponse>('/api/v1/auth/login', input).then((r) => r.data),

  logout: (refreshToken: string) =>
    http.post('/api/v1/auth/logout', { refreshToken }).then(() => undefined),

  me: () => http.get<unknown, { user: PublicUser }>('/api/v1/auth/me').then((r) => r.data.user),
};

/**
 * Sessão de login/registro: guarda o refresh e popula o access em memória.
 */
export async function establishSession(result: AuthResponse): Promise<void> {
  localStorage.setItem('gh_refresh', result.tokens.refreshToken);
  setAccessToken(result.tokens.accessToken);
}

/**
 * Restaura a sessão ao carregar a página (usa o refresh token guardado).
 * Retorna o usuário atual ou null se não houver sessão válida.
 */
export async function restoreSession(): Promise<PublicUser | null> {
  try {
    const accessToken = await refreshAccessToken();
    if (!accessToken) return null;
    const user = await authApi.me();
    setAccessToken(accessToken);
    return user;
  } catch {
    return null;
  }
}

/** Encerra a sessão local (e avisa o backend, quando possível). */
export async function destroySession(): Promise<void> {
  const refreshToken = localStorage.getItem('gh_refresh');
  if (refreshToken) {
    await authApi
      .logout(refreshToken)
      .catch(() => {
        /* backend offline — limpeza local segue */
      });
  }
  localStorage.removeItem('gh_refresh');
  setAccessToken(null);
}
