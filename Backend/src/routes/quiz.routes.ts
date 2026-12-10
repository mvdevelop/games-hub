import { Router } from 'express';
import * as controller from '../controllers/quiz.controller.js';
import { authMiddleware } from '../middleware/auth.js';
import { battleRateLimiter } from '../middleware/rateLimit.js';

export const quizRouter = Router();

// leitura pública
quizRouter.get('/categories', controller.categories);

// sessões autenticadas
quizRouter.post('/start', authMiddleware, battleRateLimiter, controller.start);
quizRouter.post('/submit', authMiddleware, battleRateLimiter, controller.submit);

// quiz diário
quizRouter.get('/daily/status', authMiddleware, controller.dailyStatus);
quizRouter.post('/daily/claim', authMiddleware, battleRateLimiter, controller.claimDaily);
