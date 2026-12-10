import { Router } from 'express';
import * as controller from '../controllers/forum.controller.js';
import { adminMiddleware } from '../middleware/admin.js';
import { authMiddleware } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { z } from 'zod';

export const forumRouter = Router();

const createThreadSchema = z.object({
  title: z.string().min(3).max(160),
  body: z.string().min(3),
  category: z.string(),
  tags: z.array(z.string()).default([]),
});

const createReplySchema = z.object({
  thread: z.string(),
  body: z.string().min(2),
});

// leitura pública
forumRouter.get('/categories', controller.listCategories);
forumRouter.get('/categories/:slug', controller.getCategory);
forumRouter.get('/threads/:slug', controller.getThread);
forumRouter.post('/replies/:id/upvote', authMiddleware, controller.upvoteReply);

// escrita autenticada
forumRouter.post('/threads', authMiddleware, validate(createThreadSchema), controller.createThread);
forumRouter.post('/threads/:id/upvote', authMiddleware, controller.upvoteThread);
forumRouter.post('/replies', authMiddleware, validate(createReplySchema), controller.addReply);

// moderação (admin)
forumRouter.post('/moderation/:id', adminMiddleware, controller.moderateThread);
forumRouter.delete('/threads/:id', authMiddleware, controller.deleteThread);
forumRouter.delete('/replies/:id', authMiddleware, controller.deleteReply);
