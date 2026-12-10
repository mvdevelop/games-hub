import mongoose from 'mongoose';
import { env } from './env.js';

mongoose.set('strictQuery', true);

/**
 * Conecta ao MongoDB com retry simples (útil em CI/free-tier).
 * Retorna o Promise para quem precisa esperar a conexão.
 */
export async function connectDb(attempts = 5): Promise<typeof mongoose> {
  for (let i = 1; i <= attempts; i += 1) {
    try {
      await mongoose.connect(env.mongodbUri, { serverSelectionTimeoutMS: 5000 });
      console.log(`[db] conectado: ${mongoose.connection.host}`);
      return mongoose;
    } catch (err) {
      console.error(`[db] tentativa ${i}/${attempts} falhou:`, err instanceof Error ? err.message : err);
      if (i === attempts) throw err;
      await new Promise((r) => setTimeout(r, 2000 * i));
    }
  }
  throw new Error('[db] não conectado');
}

export async function disconnectDb(): Promise<void> {
  await mongoose.disconnect();
}
