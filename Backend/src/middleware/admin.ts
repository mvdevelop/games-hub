import type { NextFunction, Request, Response } from 'express';
import { authMiddleware } from './auth.js';
import { forbidden } from '../utils/apiError.js';

/**
 * Exige role admin (usa authMiddleware antes).
 */
export function adminMiddleware(req: Request, res: Response, next: NextFunction): void {
  authMiddleware(req, res, () => {
    if (req.user?.role !== 'admin') {
      next(forbidden('Requer perfil de administrador'));
      return;
    }
    next();
  });
}
