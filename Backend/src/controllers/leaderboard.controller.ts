import type { Request, Response } from 'express';
import * as leaderboardService from '../services/leaderboard.service.js';

export async function top(req: Request, res: Response): Promise<void> {
  const limit = Math.min(100, Number(req.query.limit ?? 50));
  const viewerId = req.user?.id; // anônimo permitido
  const view = await leaderboardService.topOfSeason(limit, viewerId);
  res.json(view);
}

export async function season(req: Request, res: Response): Promise<void> {
  res.json(leaderboardService.currentSeason());
}
