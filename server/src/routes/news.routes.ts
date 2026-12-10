import { Router } from 'express';
import * as controller from '../controllers/news.controller.js';
import { authMiddleware } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { z } from 'zod';

export const newsRouter = Router();

const createNewsSchema = z.object({
  title: z.string().min(3).max(200),
  excerpt: z.string().max(300).default(''),
  body: z.string().min(10),
  category: z.string().min(1),
  tags: z.array(z.string()).default([]),
  imageUrl: z.string().nullable().default(null),
  featured: z.boolean().default(false),
});

// leitura pública
newsRouter.get('/', controller.list);
newsRouter.get('/categories', controller.categories);
newsRouter.get('/:slug', controller.getBySlug);

// escrita autenticada
newsRouter.post(
  '/',
  authMiddleware,
  validate(createNewsSchema),
  controller.create,
);
newsRouter.patch(
  '/:slug',
  authMiddleware,
  validate(createNewsSchema.partial()),
  controller.update,
);
newsRouter.delete('/:slug', authMiddleware, controller.remove);
