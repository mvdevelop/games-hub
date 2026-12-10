import { Router } from 'express';
import * as controller from '../controllers/auth.controller.js';
import { authMiddleware } from '../middleware/auth.js';
import { generalRateLimiter } from '../middleware/rateLimit.js';

export const authRouter = Router();

// rotas públicas (com rate limit mais rígido)
authRouter.post('/register', generalRateLimiter, controller.register);
authRouter.post('/login', generalRateLimiter, controller.login);
authRouter.post('/refresh', controller.refresh);

// rotas autenticadas
authRouter.post('/logout', authMiddleware, controller.logout);
authRouter.get('/me', authMiddleware, controller.me);
