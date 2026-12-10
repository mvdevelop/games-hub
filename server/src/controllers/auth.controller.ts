import type { Request, Response } from 'express';
import * as authService from '../services/auth.service.js';

export async function register(req: Request, res: Response): Promise<void> {
  const result = await authService.register(req.body);
  res.status(201).json({ user: result.user, tokens: result.tokens });
}

export async function login(req: Request, res: Response): Promise<void> {
  const result = await authService.login(req.body);
  res.json({ user: result.user, tokens: result.tokens });
}

export async function refresh(req: Request, res: Response): Promise<void> {
  const result = await authService.refresh(
    (req.body as { refreshToken?: string }).refreshToken ?? '',
  );
  res.json({ user: result.user, tokens: result.tokens });
}

export async function logout(req: Request, res: Response): Promise<void> {
  await authService.logout(
    (req.body as { refreshToken?: string }).refreshToken ?? '',
  );
  res.status(204).send();
}

export async function me(req: Request, res: Response): Promise<void> {
  const profile = await authService.me(req.user!.id);
  res.json({ user: profile });
}
