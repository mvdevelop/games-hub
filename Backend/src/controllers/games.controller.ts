import type { Request, Response } from 'express';
import * as gamesService from '../services/games.service.js';
import * as igdbService from '../services/igdb.service.js';

export async function list(req: Request, res: Response): Promise<void> {
  const { platform, genre, search, page, limit, daily } = req.query as Record<
    string,
    string | undefined
  >;
  const result = await gamesService.listGames({
    platform,
    genre,
    search,
    daily: daily === '1' || daily === 'true',
    page: page ? Number(page) : undefined,
    limit: limit ? Number(limit) : undefined,
  });
  res.json(result);
}

export async function listExternal(req: Request, res: Response): Promise<void> {
  const { search, limit } = req.query as Record<string, string | undefined>;
  try {
    const items = await igdbService.listIgdbGames({ search, limit: limit ? Number(limit) : undefined });
    res.json({ items, total: items.length, page: 1, pages: 1, source: 'igdb' });
  } catch (error) {
    // A IGDB é opcional: indisponibilidade não deve derrubar o processo do backend.
    console.warn('[igdb] catálogo externo indisponível:', error instanceof Error ? error.message : error);
    res.status(503).json({
      error: 'EXTERNAL_CATALOG_UNAVAILABLE',
      message: 'O catálogo externo está temporariamente indisponível.',
    });
  }
}

export async function getBySlug(req: Request, res: Response): Promise<void> {
  const result = await gamesService.getGameBySlug(req.params.slug);
  res.json(result);
}

export async function create(req: Request, res: Response): Promise<void> {
  const doc = await gamesService.createGame(req.body);
  res.status(201).json({ game: doc });
}

export async function createReview(req: Request, res: Response): Promise<void> {
  const doc = await gamesService.createReview(req.user!.id, req.body);
  res.status(201).json({ review: doc });
}

export async function platforms(req: Request, res: Response): Promise<void> {
  res.json({ platforms: gamesService.listPlatforms() });
}
