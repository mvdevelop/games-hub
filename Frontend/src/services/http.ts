import axios from 'axios';
import type { AxiosError, InternalAxiosRequestConfig } from 'axios';

/**
 * Cliente HTTP do Games-Hub.
 *
 * - Dev: `VITE_API_URL` vazio → caminhos relativos → proxy do Vite
 *   (Frontend/vite.config.ts) → `http://localhost:3000` (Backend/).
 * - Prod: `VITE_API_URL=https://api.games-hub.com` → chamada direta.
 */
export const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  timeout: 10_000,
  headers: { 'Content-Type': 'application/json' },
});

// Access token em memória (nunca em storage persistente)
let accessToken: string | null = null;

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

/** Lê o access token atual (usado pelo handshake do Socket.io). */
export function getAccessToken(): string | null {
  return accessToken;
}

type MarkedRequestConfig = InternalAxiosRequestConfig & { _retried?: boolean };

http.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (accessToken) {
    config.headers.set('Authorization', `Bearer ${accessToken}`);
  }
  return config;
});

// 401 → tenta refresh (uma vez) e repete a requisição
let refreshing: Promise<string | null> | null = null;

http.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as MarkedRequestConfig | undefined;
    if (
      error.response?.status === 401 &&
      original &&
      !original._retried &&
      original.url?.includes('/auth/refresh') === false
    ) {
      original._retried = true;
      try {
        const newToken = await refreshAccessToken();
        if (newToken) {
          original.headers.set('Authorization', `Bearer ${newToken}`);
          return http.request(original);
        }
      } catch {
        /* sessão invalidada — segue com o erro original */
      }
    }
    return Promise.reject(error);
  },
);

export async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = localStorage.getItem('gh_refresh');
  if (!refreshToken) return null;

  if (!refreshing) {
    refreshing = axios
      .post<{ user: unknown; tokens: { accessToken: string; refreshToken: string } }>(
        `${import.meta.env.VITE_API_URL || ''}/api/v1/auth/refresh`,
        { refreshToken },
      )
      .then((res) => {
        accessToken = res.data.tokens.accessToken;
        localStorage.setItem('gh_refresh', res.data.tokens.refreshToken);
        return res.data.tokens.accessToken;
      })
      .catch(() => {
        localStorage.removeItem('gh_refresh');
        accessToken = null;
        return null;
      })
      .finally(() => {
        refreshing = null;
      });
  }
  return refreshing;
}

