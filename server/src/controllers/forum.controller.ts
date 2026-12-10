import type { Request, Response } from 'express';
import * as forumService from '../services/forum.service.js';

export async function listCategories(req: Request, res: Response): Promise<void> {
  const categories = await forumService.listCategories();
  res.json({ categories });
}

export async function getCategory(req: Request, res: Response): Promise<void> {
  const result = await forumService.getCategoryBySlug(req.params.slug);
  res.json(result);
}

export async function createThread(req: Request, res: Response): Promise<void> {
  const doc = await forumService.createThread(req.user!.id, req.body);
  res.status(201).json({ thread: doc });
}

export async function getThread(req: Request, res: Response): Promise<void> {
  const result = await forumService.getThreadBySlug(req.params.slug);
  res.json(result);
}

export async function upvoteThread(req: Request, res: Response): Promise<void> {
  const count = await forumService.upvoteThread(req.params.id, req.user!.id);
  res.json({ upvotes: count });
}

export async function addReply(req: Request, res: Response): Promise<void> {
  const doc = await forumService.addReply(req.user!.id, req.body);
  res.status(201).json({ reply: doc });
}

export async function upvoteReply(req: Request, res: Response): Promise<void> {
  const count = await forumService.upvoteReply(req.params.id, req.user!.id);
  res.json({ upvotes: count });
}

export async function moderateThread(req: Request, res: Response): Promise<void> {
  const doc = await forumService.setThreadModeration(req.params.id, req.body);
  res.json({ thread: doc });
}

export async function deleteThread(req: Request, res: Response): Promise<void> {
  await forumService.deleteThread(
    req.params.id,
    req.user!.role === 'admin',
    req.user!.id,
  );
  res.status(204).send();
}

export async function deleteReply(req: Request, res: Response): Promise<void> {
  await forumService.deleteReply(
    req.params.id,
    req.user!.role === 'admin',
    req.user!.id,
  );
  res.status(204).send();
}
