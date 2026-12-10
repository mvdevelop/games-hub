import type { NextFunction, Request, Response } from 'express';

/**
 * Rate limiter em memória (por IP). Em produção multi-instância,
 * trocar por Redis — mantido enxuto para o MVP.
 */
interface WindowState {
  count: number;
  resetAt: number;
}

export function createRateLimiter(options: {
  windowMs: number;
  max: number;
}) {
  const { windowMs, max } = options;
  const buckets = new Map<string, WindowState>();

  // limpeza periódica para não vazar memória
  const interval = setInterval(
    () => {
      const now = Date.now();
      for (const [key, value] of buckets) {
        if (value.resetAt <= now) buckets.delete(key);
      }
    },
    Math.max(windowMs, 30_000),
  );
  interval.unref();

  return function rateLimiter(req: Request, res: Response, next: NextFunction): void {
    const key =
      (req.headers['x-forwarded-for'] as string | undefined)?.split(',')[0]?.trim() ??
      req.socket.remoteAddress ??
      'unknown';

    const now = Date.now();
    const state = buckets.get(key);
    if (!state || state.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }

    state.count += 1;
    if (state.count > max) {
      res.setHeader('Retry-After', Math.ceil((state.resetAt - now) / 1000));
      res.status(429).json({
        error: 'RATE_LIMITED',
        message: 'Muitas requisições — aguarde e tente novamente.',
      });
      return;
    }
    next();
  };
}

/** Limiter geral da API (60 req/min por IP). */
export const generalRateLimiter = createRateLimiter({
  windowMs: 60_000,
  max: 60,
});

/** Limiter específico de batalhas (10 req/min por IP). */
export const battleRateLimiter = createRateLimiter({
  windowMs: 60_000,
  max: 10,
});
