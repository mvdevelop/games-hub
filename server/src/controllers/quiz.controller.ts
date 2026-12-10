import type { Request, Response } from 'express';
import * as quizService from '../services/quiz.service.js';

export async function categories(req: Request, res: Response): Promise<void> {
  const list = await quizService.listQuizCategories();
  res.json({ categories: list });
}

export async function start(req: Request, res: Response): Promise<void> {
  const questions = await quizService.startQuiz({
    category: (req.body as { category?: string }).category ?? 'geral',
    difficulty: (req.body as { difficulty?: 'easy' | 'medium' | 'hard' })
      .difficulty,
    count: (req.body as { count?: number }).count,
  });
  res.json({
    questions,
    questionIds: questions.map((q) => q.id),
  });
}

export async function submit(req: Request, res: Response): Promise<void> {
  const result = await quizService.submitQuiz(req.user!.id, req.body);
  res.json(result);
}

export async function dailyStatus(req: Request, res: Response): Promise<void> {
  const status = await quizService.dailyStatus(req.user!.id);
  res.json(status);
}

export async function claimDaily(req: Request, res: Response): Promise<void> {
  const result = await quizService.claimDailyQuiz(req.user!.id);
  res.json(result);
}
