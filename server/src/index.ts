import { createApp } from './app.js';
import { connectDb, disconnectDb } from './config/db.js';
import { env } from './config/env.js';

async function main(): Promise<void> {
  await connectDb();

  const { httpServer } = createApp();

  httpServer.listen(env.port, () => {
    console.log(`[games-hub] API em http://localhost:${env.port}/api/v1`);
    console.log(`[games-hub] Socket.io em http://localhost:${env.port}/ws`);
    console.log(`[games-hub] health: http://localhost:${env.port}/health`);
  });

  const shutdown = async (signal: string): Promise<void> => {
    console.log(`[games-hub] recebendo ${signal}, encerrando...`);
    httpServer.close(async () => {
      await disconnectDb();
      process.exit(0);
    });
    // força saída após 10s
    setTimeout(() => process.exit(1), 10_000).unref();
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

main().catch((err) => {
  console.error('[games-hub] falha ao iniciar:', err);
  process.exit(1);
});
