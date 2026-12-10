/**
 * Importa dados de APIs GRATUITAS (sem chave) para popular o banco —
 * baseadas na listagem do public-apis:
 *
 * - Open Trivia DB (https://opentdb.com) — categoria 22 "Video Games"
 *   → perguntas de quiz e batalhas (`battleEligible`).
 * - FreeToGame (https://freeto.play) — títulos de games F2P reais
 *   → banco de `Game` (capas, gêneros, plataformas).
 *
 * Uso: npm --prefix Backend run db:import
 * (idempotente: upsert por `question`/`slug` — pode rodar a qualquer momento)
 */
import { connectDb, disconnectDb } from '../config/db.js';
import { QuizQuestion } from '../models/QuizQuestion.js';
import { Game } from '../models/Game.js';
import { slugify } from '../utils/slug.js';

// ---------------------------------------------------------------------------
// Open Trivia DB — https://opentdb.com (no auth)
// ---------------------------------------------------------------------------

interface OpentdbResult {
  question: string;
  correct_answer: string;
  incorrect_answers: string[];
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
}

interface OpentdbResponse {
  response_code: number;
  results?: OpentdbResult[];
  message?: string;
}

const TRIVIA_CATEGORIES: Array<{ id: number; label: string }> = [
  { id: 22, label: 'video-games' },
  { id: 27, label: 'esportes' },
];

async function fetchTrivia(cat: number, amount: number): Promise<OpentdbResult[]> {
  const url = `https://opentdb.com/api.php?category=${cat}&amount=${amount}&type=multiple&encoding=json3`;
  const res = await fetch(url, { headers: { 'User-Agent': 'games-hub-seed/0.1' } });
  if (!res.ok) throw new Error(`Open Trivia DB: HTTP ${res.status}`);
  const data = (await res.json()) as OpentdbResponse;
  if (data.response_code !== 0) {
    throw new Error(`Open Trivia DB: ${data.message ?? 'erro desconhecido'}`);
  }
  return data.results ?? [];
}

async function importTrivia(): Promise<number> {
  let total = 0;

  for (const cat of TRIVIA_CATEGORIES) {
    const results = await fetchTrivia(cat.id, 25);

    for (const r of results) {
      const options = [r.correct_answer, ...r.incorrect_answers];
      if (options.length < 4) continue;

      // dedupe: mesma pergunta já importada?
      const exists = await QuizQuestion.countDocuments({ question: r.question });
      if (exists > 0) continue;

      // embaralha as opções (correctIndex acompanha a nova posição) para o
      // banco não armazenar "resposta certa sempre em 0"
      const shuffled: string[] = [];
      const pool = [...options];
      while (pool.length > 0) {
        shuffled.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
      }
      const correctIndex = shuffled.indexOf(r.correct_answer);

      await QuizQuestion.create({
        category: cat.label,
        difficulty: r.difficulty,
        question: r.question,
        options: shuffled.slice(0, 4),
        correctIndex,
        explanation: '',
        battleEligible: r.difficulty === 'easy',
        usedCount: 0,
      });
      total += 1;
    }
  }

  return total;
}

// ---------------------------------------------------------------------------
// FreeToGame — https://freeto.play (no auth, POST)
// ---------------------------------------------------------------------------

interface FreeToGame {
  name: string;
  slug: string;
  platform: number;
  genre?: string | null;
  release_date: string;
  image?: string | null;
  developer?: string | null;
  short_description?: string | null;
}

interface FreeToResponse {
  data?: FreeToGame[];
  status?: number;
}

const PLATFORM_LABELS: Record<number, string> = {
  1: 'pc',
  2: 'android',
  3: 'ios',
  4: 'web',
};

async function fetchFreeToGames(limit = 30): Promise<FreeToGame[]> {
  const res = await fetch('https://freeto.play/api/v1/game/all', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'User-Agent': 'games-hub-seed/0.1' },
    body: JSON.stringify({ limit }),
  });
  if (!res.ok) throw new Error(`FreeToGame: HTTP ${res.status}`);
  const data = (await res.json()) as FreeToResponse;
  return data.data ?? [];
}

async function importGames(): Promise<number> {
  let total = 0;

  try {
    const games = await fetchFreeToGames(30);
    for (const g of games) {
      const slug = slugify(g.name);
      const exists = await Game.countDocuments({ slug });
      if (exists > 0) continue;

      await Game.create({
        title: g.name,
        slug,
        description: g.short_description?.trim() || `Jogo gratuito: ${g.name}.`,
        story: '',
        posterUrl: g.image ?? null,
        coverUrl: g.image ?? null,
        genres: g.genre ? [g.genre.toLowerCase()] : ['f2p'],
        platforms: [PLATFORM_LABELS[g.platform] ?? 'pc'],
        releaseDate: g.release_date ? new Date(g.release_date) : new Date(),
        developer: g.developer ?? '',
        publisher: g.developer ?? 'FreeToGame',
        mvpdbId: null,
        averageScore: 0,
        reviewsCount: 0,
      });
      total += 1;
    }
  } catch (err) {
    console.warn(
      `[import] FreeToGame indisponível (${(err as Error).message}) — pulando jogos.`,
    );
  }

  return total;
}

// ---------------------------------------------------------------------------

async function main(): Promise<void> {
  await connectDb();
  try {
    console.log('[import] Open Trivia DB (video games + esportes)...');
    const trivia = await importTrivia();
    console.log(`[import] ${trivia} perguntas novas no banco de quiz.`);

    console.log('[import] FreeToGame (games F2P)...');
    const games = await importGames();
    console.log(`[import] ${games} jogos novos no banco.`);

    console.log('[import] concluído ✅');
  } finally {
    await disconnectDb();
  }
}

main().catch((err) => {
  console.error('[import] erro:', err);
  process.exit(1);
});
