import { Router } from 'express';
import * as controller from '../controllers/battles.controller.js';
import { authMiddleware } from '../middleware/auth.js';
import { battleRateLimiter, generalRateLimiter } from '../middleware/rateLimit.js';

export const battlesRouter = Router();

// ações autenticadas
battlesRouter.post('/rooms', authMiddleware, battleRateLimiter, controller.createRoom);
battlesRouter.post('/join', authMiddleware, battleRateLimiter, controller.joinRoom);
battlesRouter.post('/rooms/:code/answer', authMiddleware, battleRateLimiter, controller.answer);
battlesRouter.post('/rooms/:code/lifeline', authMiddleware, battleRateLimiter, controller.lifeline);
battlesRouter.post('/rooms/:code/leave', authMiddleware, battleRateLimiter, controller.leave);

// leitura pública
battlesRouter.get('/rooms/:code', generalRateLimiter, controller.getRoom);
battlesRouter.get('/match', authMiddleware, generalRateLimiter, controller.quickMatch);
battlesRouter.get('/leaderboard', generalRateLimiter, controller.leaderboard);
