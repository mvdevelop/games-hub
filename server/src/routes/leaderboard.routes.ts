import { Router } from 'express';
import * as controller from '../controllers/leaderboard.controller.js';
import { optionalAuth } from '../middleware/auth.js';

export const leaderboardRouter = Router();

leaderboardRouter.get('/top', optionalAuth, controller.top);
leaderboardRouter.get('/season', controller.season);
