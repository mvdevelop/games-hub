import { Router } from 'express';
import * as controller from '../controllers/walkthroughs.controller.js';
import { authMiddleware } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { z } from 'zod';

export const walkthroughsRouter = Router();

const createSchema = z.object({
  title: z.string().min(3).max(200),
  body: z.string().min(10),
  game: z.string(),
  tags: z.array(z.string()).default([]),
});

walkthroughsRouter.get('/', controller.list);
walkthroughsRouter.get('/:slug', controller.getBySlug);
walkthroughsRouter.post(
  '/',
  authMiddleware,
  validate(createSchema),
  controller.create,
);
walkthroughsRouter.delete('/:slug', authMiddleware, controller.remove);
