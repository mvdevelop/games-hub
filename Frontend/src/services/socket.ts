import { io, type Socket } from 'socket.io-client';
import { getAccessToken } from './http';

/**
 * Cliente Socket.io do Games-Hub.
 * Dev: origem vazia → caminho relativo /ws → proxy do Vite → http://localhost:3000/ws.
 * Prod: origem completa via VITE_WS_URL (ou derivada de VITE_API_URL).
 */
function socketBase(): string {
  const explicit = import.meta.env.VITE_WS_URL;
  if (explicit) return explicit;
  const api = import.meta.env.VITE_API_URL;
  if (api) return new URL(api, window.location.origin).origin;
  return ''; // relativo → dev server / proxy
}

let instance: Socket | null = null;

export function createSocket(): Socket {
  if (instance?.connected) return instance;

  instance = io(socketBase() || undefined, {
    path: '/ws/socket.io',
    // o access token vive apenas em memória (http.ts) — nunca em storage persistente
    auth: { token: getAccessToken() },
    transports: ['websocket', 'polling'],
    reconnectionAttempts: 5,
  });

  return instance;
}

export function disconnectSocket(): void {
  instance?.disconnect();
  instance = null;
}
