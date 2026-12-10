import { http } from './http';
import type { QuizQuestionView, QuizResult } from '../types';

/** Pergunta local: inclui o gabarito para pontuar offline. */
export interface LocalQuestion extends QuizQuestionView {
  correctIndex: number;
  /** Explicação exibida após a resposta (opcional). */
  explanation?: string;
}

/**
 * Banco local de quiz — fallback imediato quando a API está offline
 * (perguntas de games; o banco real vem de /api/v1/quiz).
 */
export const LOCAL_QUIZ: LocalQuestion[] = [
  {
    id: 'lq-1',
    category: 'geral',
    difficulty: 'easy',
    question: 'Qual empresa criou o Minecraft?',
    options: ['Mojang', 'Valve', 'Riot', 'Supergiant'],
    correctIndex: 0,
  },
  {
    id: 'lq-2',
    category: 'geral',
    difficulty: 'easy',
    question: 'Em qual ano o primeiro Zelda foi lançado (NES)?',
    options: ['1985', '1987', '1989', '1991'],
    correctIndex: 0,
  },
  {
    id: 'lq-3',
    category: 'geral',
    difficulty: 'medium',
    question: 'Qual a plataforma original do Sonic?',
    options: ['PS1', 'Sega Mega Drive', 'SFC', 'Atari 2600'],
    correctIndex: 1,
  },
  {
    id: 'lq-4',
    category: 'geral',
    difficulty: 'medium',
    question: 'Quem desenvolveu o Elden Ring?',
    options: ['FromSoftware', 'Bandai', 'Capcom', 'Tencent'],
    correctIndex: 0,
  },
  {
    id: 'lq-5',
    category: 'geral',
    difficulty: 'hard',
    question: 'Qual a resolução nativa da série Xbox Series X?',
    options: ['1080p', '1440p', '4K', '8K'],
    correctIndex: 2,
  },
  {
    id: 'lq-6',
    category: 'geral',
    difficulty: 'easy',
    question: 'Qual o Awakening de Naruto no NUN01?',
    options: ['9-Caudas', 'Chidori', 'Shukaku da Gaara', 'Rasengan'],
    correctIndex: 0,
  },
];

export const quizApi = {
  categories: () => http.get<{ categories: string[] }>('/api/v1/quiz/categories'),

  start: (input: { category: string; difficulty?: string; count?: number }) =>
    http
      .post<{ questions: QuizQuestionView[]; questionIds: string[] }>('/api/v1/quiz/start', input)
      .then((r) => r.data),

  submit: (input: {
    category: string;
    difficulty?: string;
    answers: Record<string, number>;
    questionIds: string[];
  }) => http.post<QuizResult>('/api/v1/quiz/submit', input).then((r) => r.data),

  dailyStatus: () =>
    http
      .get<{ available: boolean; today: string; claimedXp: number }>('/api/v1/quiz/daily/status')
      .then((r) => r.data),

  claimDaily: () =>
    http
      .post<{ questionIds: string[]; questions: QuizQuestionView[]; session: string; category: string }>(
        '/api/v1/quiz/daily/claim',
      )
      .then((r) => r.data),
};
