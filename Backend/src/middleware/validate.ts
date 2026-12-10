import type { NextFunction, Request, Response } from 'express';
import type { ZodSchema } from 'zod';

/**
 * Valida o body com um schema zod e repõe req.body com o valor parseado.
 * Uso: `router.post('/x', validate(createThreadSchema), handler)`
 */
export function validate(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const message = result.error.errors
        .map((e) => `${e.path.join('.') || 'body'}: ${e.message}`)
        .join('; ');
      res.status(400).json({ error: 'VALIDATION', message });
      return;
    }
    req.body = result.data;
    next();
  };
}
