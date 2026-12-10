import type { Request, Response } from 'express';
import * as newsService from '../services/news.service.js';

export async function list(req: Request, res: Response): Promise<void> {
  const { category, tag, page, limit, featured } = req.query as Record<
    string,
    string | undefined
  >;
  const result = await newsService.listNews({
    category,
    tag,
    featured:
      featured === 'true' ? true : featured === 'false' ? false : undefined,
    page: page ? Number(page) : undefined,
    limit: limit ? Number(limit) : undefined,
  });
  res.json(result);
}

export async function getBySlug(req: Request, res: Response): Promise<void> {
  const result = await newsService.getNewsBySlug(req.params.slug);
  res.json(result);
}

export async function create(req: Request, res: Response): Promise<void> {
  const doc = await newsService.createNews(req.user!.id, req.body);
  res.status(201).json({ news: doc });
}

export async function update(req: Request, res: Response): Promise<void> {
  const doc = await newsService.updateNews(
    req.params.slug,
    req.user!.id,
    req.body,
  );
  res.json({ news: doc });
}

export async function remove(req: Request, res: Response): Promise<void> {
  await newsService.deleteNews(
    req.params.slug,
    req.user!.id,
    req.user!.role === 'admin',
  );
  res.status(204).send();
}

export async function categories(req: Request, res: Response): Promise<void> {
  const list = await newsService.listCategories();
  res.json({ categories: list });
}
