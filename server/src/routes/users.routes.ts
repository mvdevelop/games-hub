import { Router } from 'express';
import * as controller from '../controllers/users.controller.js';
import { authMiddleware } from '../middleware/auth.js';

export const usersRouter = Router();

// perfis por id (antes do :username, senão "/id" seria capturado como username)
usersRouter.get('/id/:id', controller.getById);
usersRouter.get('/id/:id/history', controller.getHistory);

// perfil público por username
usersRouter.get('/:username', controller.getProfile);

// perfil próprio (autenticado)
usersRouter.patch('/me', authMiddleware, controller.updateProfile);
