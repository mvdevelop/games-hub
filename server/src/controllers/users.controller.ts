import type { Request, Response } from 'express';
import * as usersService from '../services/users.service.js';

export async function getProfile(req: Request, res: Response): Promise<void> {
  const profile = await usersService.getProfileByUsername(req.params.username);
  res.json({ user: profile });
}

export async function getById(req: Request, res: Response): Promise<void> {
  const profile = await usersService.getProfileById(req.params.id);
  res.json({ user: profile });
}

export async function getHistory(req: Request, res: Response): Promise<void> {
  const history = await usersService.getHistory(req.params.id);
  res.json(history);
}

export async function updateProfile(req: Request, res: Response): Promise<void> {
  const profile = await usersService.updateProfile(req.user!.id, req.body);
  res.json({ user: profile });
}
