import express, { type Express } from 'express';
import cors from 'cors';
import http from 'node:http';
import { Server } from 'socket.io';
import { apiRouter } from './routes/index.js';
import { notFoundHandler, errorHandler } from './middleware/error.js';
import { generalRateLimiter } from './middleware/rateLimit.js';
import { env } from './config/env.js';
import { registerBattlesNamespace } from './sockets/battles.socket.js';

/**
 * Monta o Express + Socket.io. Exportado como fábrica p/ os testes
 * (não abre porta).
 */
export function createApp(): {
  app: Express;
  httpServer: http.Server;
  io: Server;
} {
  const app = express();

  const corsOptions: cors.CorsOptions =
    env.corsOrigins.length > 0
      ? { origin: env.corsOrigins }
      : { origin: true, credentials: true }; // dev: espelha a origem

  app.use(cors(corsOptions));
  app.use(express.json({ limit: '1mb' }));

  app.get('/health', (_req, res) => {
    res.json({ ok: true, service: 'games-hub-server', time: new Date().toISOString() });
  });

  app.use('/api/v1', generalRateLimiter, apiRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  const httpServer = http.createServer(app);
  const io = new Server(httpServer, {
    cors: corsOptions,
    path: '/ws/socket.io',
  });

  registerBattlesNamespace(io);

  return { app, httpServer, io };
}
