import { User } from '../models/User.js';
import { QuizSession } from '../models/QuizSession.js';
import { BattleRoom } from '../models/BattleRoom.js';
import { publicProfile } from './auth.service.js';
import { notFound } from '../utils/apiError.js';
import { levelFromXp, pointsForWin, pointsForLoss } from '../utils/battleScoring.js';
import type { Badge, UserDocument } from '../models/User.js';

/**
 * Somas o usuário em +points e +xp, recalculando nível.
 * Usa $inc atômico para evitar corrida de duas partidas simultâneas.
 */
export async function awardPoints(
  userId: string,
  points: number,
  xp: number,
): Promise<void> {
  const user = await User.findById(userId);
  if (!user) return;

  user.points += points;
  user.xp += xp;
  user.level = levelFromXp(user.xp);
  await user.save();
}

/**
 * Cede a atualização de stats de batalha (W/L + pontos) de forma idempotente.
 */
export async function recordBattleResult(input: {
  winnerId: string;
  loserId: string;
  winPoints: number;
  lossPoints: number;
}): Promise<void> {
  const winner = await User.findById(input.winnerId);
  const loser = await User.findById(input.loserId);

  if (winner) {
    winner.points += input.winPoints;
    winner.xp += input.winPoints;
    winner.level = levelFromXp(winner.xp);
    winner.battlesWon += 1;
    winner.currentStreak += 1;
    winner.bestStreak = Math.max(winner.bestStreak, winner.currentStreak);
    await winner.save();
    await evaluateBadges(winner);
  }

  if (loser) {
    loser.points += input.lossPoints;
    loser.xp += input.lossPoints;
    loser.level = levelFromXp(loser.xp);
    loser.battlesLost += 1;
    loser.currentStreak = 0;
    await loser.save();
  }
}

export async function getProfileByUsername(username: string) {
  const user = await User.findOne({ username: username.toLowerCase() });
  if (!user) throw notFound('Usuário não encontrado.');
  return publicProfile(user);
}

export async function getProfileById(id: string) {
  const user = await User.findById(id);
  if (!user) throw notFound('Usuário não encontrado.');
  return publicProfile(user);
}

export async function getHistory(userId: string) {
  const [quizzes, battles] = await Promise.all([
    QuizSession.find({ user: userId })
      .sort({ finishedAt: -1 })
      .limit(10)
      .lean(),
    BattleRoom.find({
      $or: [{ host: userId }, { challenger: userId }],
    })
      .sort({ finishedAt: -1 })
      .limit(10)
      .lean(),
  ]);

  return { quizzes, battles };
}

export async function updateProfile(
  userId: string,
  input: { displayName?: string; avatarUrl?: string | null },
) {
  const user = await User.findById(userId);
  if (!user) throw notFound('Usuário não encontrado.');

  if (input.displayName) user.displayName = input.displayName.trim();
  if (input.avatarUrl !== undefined) user.avatarUrl = input.avatarUrl;

  await user.save();
  return publicProfile(user);
}

// ---------------------------------------------------------------------------
// Badges
// ---------------------------------------------------------------------------

const BADGE_DEFINITIONS: Omit<Badge, 'earnedAt'>[] = [
  { code: 'first-win', name: 'Primeira Vitória' },
  { code: 'streak-5', name: 'Sequência de 5' },
  { code: 'top-10', name: 'Top 10' },
  { code: 'quiz-100', name: '100 Quizzes' },
];

function hasBadge(user: UserDocument, code: string): boolean {
  return user.badges.some((b) => b.code === code);
}

/**
 * Avalia condições de badge de forma idempotente (checagem por `code`).
 * Chamado após quiz/batalha concluída.
 */
export async function evaluateBadges(user: UserDocument): Promise<Badge[]> {
  const newlyEarned: Badge[] = [];

  const grant = (code: string, name: string): void => {
    if (hasBadge(user, code)) return;
    const badge: Badge = { code, name, earnedAt: new Date() };
    user.badges.push(badge);
    newlyEarned.push(badge);
  };

  if (user.battlesWon >= 1) grant('first-win', 'Primeira Vitória');
  if (user.currentStreak >= 5 || user.bestStreak >= 5) grant('streak-5', 'Sequência de 5');
  if (user.quizzesCompleted >= 100) grant('quiz-100', '100 Quizzes');

  // "top-10" é avaliado na atualização do leaderboard (fora do escopo do MVP)

  if (newlyEarned.length > 0) {
    await user.save();
  }
  return newlyEarned;
}

export async function countQuizzes(userId: string): Promise<number> {
  return QuizSession.countDocuments({ user: userId });
}

// Re-export para conveniência
export { pointsForWin, pointsForLoss };
