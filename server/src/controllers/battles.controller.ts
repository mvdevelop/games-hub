import type { Request, Response } from 'express';
import * as battlesService from '../services/battles.service.js';

export async function createRoom(req: Request, res: Response): Promise<void> {
  const code = await battlesService.createRoom(req.user!.id);
  res.status(201).json({ code });
}

export async function joinRoom(req: Request, res: Response): Promise<void> {
  const code = await battlesService.joinRoom(
    (req.body as { code?: string }).code ?? '',
    req.user!.id,
  );
  res.json({ code });
}

export async function getRoom(req: Request, res: Response): Promise<void> {
  const state = await battlesService.buildPublicState(req.params.code);
  res.json(state);
}

export async function answer(req: Request, res: Response): Promise<void> {
  const optionIndex = Number((req.body as { optionIndex?: number }).optionIndex);
  if (!Number.isInteger(optionIndex) || optionIndex < 0 || optionIndex > 3) {
    res.status(400).json({ error: 'BAD_REQUEST', message: 'optionIndex inválido.' });
    return;
  }
  const state = await battlesService.submitAnswer(
    req.params.code,
    req.user!.id,
    optionIndex,
  );
  res.json(state);
}

export async function lifeline(req: Request, res: Response): Promise<void> {
  const type = (req.body as { type?: 'fifty' | 'skip' }).type;
  if (type !== 'fifty' && type !== 'skip') {
    res.status(400).json({ error: 'BAD_REQUEST', message: 'type inválido.' });
    return;
  }
  const state = await battlesService.useLifeline(
    req.params.code,
    req.user!.id,
    type,
  );
  res.json(state);
}

export async function leave(req: Request, res: Response): Promise<void> {
  const state = await battlesService.leaveRoom(req.params.code, req.user!.id);
  res.json(state);
}

export async function quickMatch(req: Request, res: Response): Promise<void> {
  const code = await battlesService.findWaitingRoom();
  res.json({ code });
}

export async function leaderboard(req: Request, res: Response): Promise<void> {
  const limit = Number(req.query.limit ?? 10);
  const entries = await battlesService.battlesLeaderboard(limit);
  res.json({ entries });
}
