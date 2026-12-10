import { levelFromXp } from './battleScoring.js';

export type QuizDifficulty = 'easy' | 'medium' | 'hard';

/** XP base por pergunta acertada, por dificuldade. */
const XP_PER_CORRECT: Record<QuizDifficulty, number> = {
  easy: 5,
  medium: 10,
  hard: 20,
};

/** Bônus por completar a sessão (independente de acertos). */
const COMPLETION_BONUS = 10;

/**
 * XP de uma sessão de quiz.
 * - `correct * base[dificuldade]` + bônus de conclusão.
 * - Multiplicador de streak: +10% por cada 5 acertos consecutivos além do
 *   primeiro bloco de 5 (ex.: 5 acertos = 1.0, 10 = 1.1, 15 = 1.2).
 * - 100% da dificuldade `hard` recebe bônus de perfeição de 50.
 */
export function quizXp(
  correct: number,
  total: number,
  difficulty: QuizDifficulty,
  streakMultiplier = 1,
): number {
  if (total <= 0) return 0;
  const clampedCorrect = Math.max(0, Math.min(correct, total));

  let xp = clampedCorrect * XP_PER_CORRECT[difficulty] + COMPLETION_BONUS;

  // multiplicador de streak (já vem do serviço; validado aqui)
  xp *= Math.max(streakMultiplier, 1);

  // bônus de perfeição
  if (clampedCorrect === total && total > 0 && difficulty === 'hard') {
    xp += 50;
  }

  return Math.round(xp);
}

/**
 * Multiplicador de streak a partir do total de acertos consecutivos
 * (contado pelo serviço antes de zerar após derrota).
 */
export function streakMultiplierFromStreak(streak: number): number {
  const bonusBlocks = Math.floor(Math.max(streak - 5, 0) / 5);
  return 1 + bonusBlocks * 0.1;
}

export { levelFromXp };
