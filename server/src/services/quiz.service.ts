import { QuizQuestion } from '../models/QuizQuestion.js';
import { QuizSession } from '../models/QuizSession.js';
import { User } from '../models/User.js';
import {
  quizXp,
  streakMultiplierFromStreak,
  type QuizDifficulty,
} from '../utils/quizScoring.js';
import { levelFromXp } from '../utils/battleScoring.js';
import { notFound } from '../utils/apiError.js';

export interface QuizQuestionView {
  id: string;
  category: string;
  difficulty: string;
  question: string;
  options: string[];
}

function toView(q: {
  _id: unknown;
  category: string;
  difficulty: string;
  question: string;
  options: string[];
}): QuizQuestionView {
  return {
    id: q._id.toString(),
    category: q.category,
    difficulty: q.difficulty,
    question: q.question,
    options: q.options,
  };
}

/**
 * Sorteia N perguntas de quiz sem vazar `correctIndex`.
 * Se `battle` for true, usa só perguntas `battleEligible` (por enquanto).
 */
export async function startQuiz(input: {
  category: string;
  difficulty?: QuizDifficulty;
  count?: number;
  battle?: boolean;
}): Promise<QuizQuestionView[]> {
  const count = Math.min(20, Math.max(1, input.count ?? 10));

  const query: Record<string, unknown> = {
    category: input.category,
  };
  if (input.difficulty) query.difficulty = input.difficulty;
  if (input.battle) query.battleEligible = true;

  interface LeanQuestion {
    _id: unknown;
    category: string;
    difficulty: string;
    question: string;
    options: string[];
  }

  const questions = (await QuizQuestion.find(query)
    .sort({ usedCount: 1 })
    .limit(count)
    .lean()) as unknown as LeanQuestion[];

  // As opções ficam na ORDEM ORIGINAL (o `correctIndex` secreto aponta para ela).
  // O servidor nunca embaralha: se o cliente quiser embaralhar a exibição, deve
  // mapear de volta para o índice original antes de enviar a resposta.
  const views = questions.map((q) => toView(q));

  if (views.length === 0) {
    throw notFound('Nenhuma pergunta encontrada para esta combinação.');
  }
  return views;
}

export async function listQuizCategories() {
  return QuizQuestion.distinct('category');
}

/**
 * Finaliza a sessão: valida respostas, pontua XP, atualiza streak e
 * registra `QuizSession`. `answers` é um mapa `questionId -> optionIndex`.
 */
export async function submitQuiz(
  userId: string,
  input: {
    category: string;
    difficulty?: QuizDifficulty;
    answers: Record<string, number>;
    questionIds: string[];
    /** ID da sessão diária pré-criada (claimDailyQuiz) */
    dailySessionId?: string;
  },
) {
  const user = await User.findById(userId);
  if (!user) throw notFound('Usuário não encontrado.');

  interface LeanQuestion {
    _id: unknown;
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }

  const questions = (await QuizQuestion.find({
    _id: { $in: input.questionIds },
  })
    .select('+correctIndex +explanation')
    .lean()) as unknown as LeanQuestion[];

  let correct = 0;
  for (const q of questions) {
    const choice = input.answers[q._id.toString()];
    if (choice === q.correctIndex) correct += 1;
  }

  const total = input.questionIds.length;
  const streak = user.currentStreak + (correct >= Math.ceil(total / 2) ? 1 : 0);
  user.currentStreak = streak;
  user.bestStreak = Math.max(user.bestStreak, streak);
  user.quizzesCompleted += 1;

  const multiplier = streakMultiplierFromStreak(streak);
  const xp = quizXp(correct, total, (input.difficulty ?? 'medium') as QuizDifficulty, multiplier);

  // atualiza pontuação de forma única (sem duplicar com awardPoints)
  user.points += xp;
  user.xp += xp;
  user.level = levelFromXp(user.xp);
  await user.save();

  // Diário: atualiza a sessão pré-reservada; normal: cria nova
  let sessionId: string;
  if (input.dailySessionId) {
    await QuizSession.updateOne(
      { _id: input.dailySessionId, user: user._id, dailyDay: todayKey() },
      { correct, total, xpAwarded: xp, finishedAt: new Date() },
    );
    sessionId = input.dailySessionId;
  } else {
    const session = await QuizSession.create({
      user: user._id,
      category: input.category,
      difficulty: input.difficulty ?? 'medium',
      correct,
      total,
      xpAwarded: xp,
      finishedAt: new Date(),
    });
    sessionId = session._id.toString();
  }

  // marca as perguntas como usadas (para sorteio futuro)
  await QuizQuestion.updateMany(
    { _id: { $in: input.questionIds } },
    { $inc: { usedCount: 1 } },
  );

  return {
    correct,
    total,
    xp,
    streak,
    session: sessionId,
    questions: questions.map((q) => ({
      id: q._id.toString(),
      question: q.question,
      explanation: (q.explanation as string) ?? '',
      correctIndex: q.correctIndex as number,
      options: q.options as string[],
    })),
  };
}

// ---------------------------------------------------------------------------
// Quiz diário
// ---------------------------------------------------------------------------

export function todayKey(): string {
  return new Date().toISOString().slice(0, 10); // YYYY-MM-DD UTC
}

export async function dailyStatus(userId: string) {
  const claimed = await QuizSession.findOne({
    user: userId,
    dailyDay: todayKey(),
  }).lean();
  return {
    available: !claimed,
    today: todayKey(),
    claimedXp: claimed?.xpAwarded ?? 0,
  };
}

/**
 * Cria o quiz diário do usuário (1x/dia — índice único sparse em
 * `QuizSession(user, dailyDay)`). Se já criado hoje, lança conflict.
 */
export async function claimDailyQuiz(userId: string) {
  const user = await User.findById(userId);
  if (!user) throw notFound('Usuário não encontrado.');

  const already = await QuizSession.findOne({
    user: user._id,
    dailyDay: todayKey(),
  }).lean();
  if (already) throw conflict('Quiz diário já foi realizado hoje.');

  const category = (await QuizQuestion.distinct('category'))[0];
  if (!category) throw notFound('Banco de perguntas vazio.');

  const views = await startQuiz({ category, count: 10 });

  // reserva a sessão diária (1x/dia)
  const session = await QuizSession.create({
    user: user._id,
    category,
    difficulty: 'medium',
    correct: 0,
    total: views.length,
    xpAwarded: 0,
    dailyDay: todayKey(),
    finishedAt: new Date(),
  });

  return {
    category,
    questionIds: views.map((v) => v.id),
    questions: views,
    session: session._id.toString(),
  };
}
