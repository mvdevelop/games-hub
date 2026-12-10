import type { Request, Response } from 'express';
import * as walkthroughsService from '../services/walkthroughs.service.js';

export async function list(req: Request, res: Response): Promise<void> {
  const { game, search, page, limit } = req.query as Record<
    string,
    string | undefined
  >;
  const result = await walkthroughsService.listWalkthroughs({
    game,
    search,
    page: page ? Number(page) : undefined,
    limit: limit ? Number(limit) : undefined,
  });
  res.json(result);
}

export async function getBySlug(req: Request, res: Response): Promise<void> {
  const result = await walkthroughsService.getWalkthroughBySlug(req.params.slug);
  res.json(result);
}

export async function create(req: Request, res: Response): Promise<void> {
  const doc = await walkthroughsService.createWalkthrough(req.user!.id, req.body);
  res.status(201).json({ walkthrough: doc });
}

export async function remove(req: Request, res: Response): Promise<void> {
  await walkthroughsService.deleteWalkthrough(
    req.params.slug,
    req.user!.id,
    req.user!.role === 'admin',
  );
  res.status(204).send();
}
