import { Router } from 'express';
import * as controller from '../controllers/games.controller.js';
import { adminMiddleware } from '../middleware/admin.js';
import { authMiddleware } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { z } from 'zod';

export const gamesRouter = Router();

const createGameSchema = z.object({
  title: z.string().min(2).max(120),
  description: z.string().default(''),
  story: z.string().default(''),
  posterUrl: z.string().nullable().default(null),
  coverUrl: z.string().nullable().default(null),
  genres: z.array(z.string()).default([]),
  platforms: z.array(z.string()).default(['pc']),
  releaseDate: z.string(),
  developer: z.string().default(''),
  publisher: z.string().default(''),
});

const createReviewSchema = z.object({
  game: z.string(),
  rating: z.number().int().min(1).max(10),
  text: z.string().min(5),
  pros: z.array(z.string()).default([]),
  cons: z.array(z.string()).default([]),
});

// leitura pública
gamesRouter.get('/', controller.list);
gamesRouter.get('/external', controller.listExternal);
gamesRouter.get('/platforms', controller.platforms);
gamesRouter.get('/:slug', controller.getBySlug);

// escrita
gamesRouter.post('/', adminMiddleware, validate(createGameSchema), controller.create);
gamesRouter.post(
  '/reviews',
  authMiddleware,
  validate(createReviewSchema),
  controller.createReview,
);
