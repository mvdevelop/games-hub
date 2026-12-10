import { Router } from 'express';
import { authRouter } from './auth.routes.js';
import { usersRouter } from './users.routes.js';
import { newsRouter } from './news.routes.js';
import { gamesRouter } from './games.routes.js';
import { walkthroughsRouter } from './walkthroughs.routes.js';
import { forumRouter } from './forum.routes.js';
import { quizRouter } from './quiz.routes.js';
import { battlesRouter } from './battles.routes.js';
import { leaderboardRouter } from './leaderboard.routes.js';

export const apiRouter = Router();

apiRouter.use('/auth', authRouter);
apiRouter.use('/users', usersRouter);
apiRouter.use('/news', newsRouter);
apiRouter.use('/games', gamesRouter);
apiRouter.use('/walkthroughs', walkthroughsRouter);
apiRouter.use('/forum', forumRouter);
apiRouter.use('/quiz', quizRouter);
apiRouter.use('/battles', battlesRouter);
apiRouter.use('/leaderboard', leaderboardRouter);
