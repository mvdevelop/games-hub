import type { NextFunction, Request, Response } from 'express';
import { ApiError } from '../utils/apiError.js';
import { env } from '../config/env.js';

/**
 * 404 para rotas desconhecidas.
 */
export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    error: 'NOT_FOUND',
    message: `Rota não encontrada: ${req.method} ${req.path}`,
  });
}

/**
 * Traduz ApiError e erros genéricos em respostas JSON consistentes.
 * Em produção, nunca vaza stack trace para o cliente.
 */
export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction,
): void {
  if (err instanceof ApiError) {
    res.status(err.status).json({ error: err.code, message: err.message });
    return;
  }

  // Erro de validação do zod (já traduzido no middleware validate, mas fallback)
  const anyErr = err as { name?: string; message?: string; status?: number };
  if (anyErr?.status && anyErr.status >= 400 && anyErr.status < 500) {
    res.status(anyErr.status).json({ error: 'VALIDATION', message: anyErr.message });
    return;
  }

  console.error('[error]', err);
  res.status(500).json({
    error: 'INTERNAL',
    message:
      env.nodeEnv === 'production'
        ? 'Erro interno do servidor'
        : (anyErr?.message ?? 'Erro interno do servidor'),
  });
}
