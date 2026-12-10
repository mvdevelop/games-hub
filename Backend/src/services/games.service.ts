import { Types } from 'mongoose';
import { Game } from '../models/Game.js';
import { Review } from '../models/Review.js';
import { slugify } from '../utils/slug.js';
import { badRequest, conflict, notFound } from '../utils/apiError.js';
import type { Platform } from '../models/Game.js';

export interface GameListFilters {
  platform?: string;
  genre?: string;
  search?: string;
  page?: number;
  limit?: number;
  daily?: boolean;
}

export async function listGames(filters: GameListFilters) {
  const page = Math.max(1, filters.page ?? 1);
  const limit = Math.min(50, Math.max(1, filters.limit ?? 20));

  const query: Record<string, unknown> = {};
  if (filters.platform) query.platforms = filters.platform;
  if (filters.genre) query.genres = filters.genre;
  if (filters.search?.trim()) {
    query.title = { $regex: filters.search.trim(), $options: 'i' };
  }

  // "Jogo do dia" — estável por dia (determinístico)
  if (filters.daily) {
    const games = await Game.find().sort({ title: 1 }).lean();
    if (games.length === 0) throw notFound('Nenhum jogo cadastrado.');
    const dayOfYear = Math.floor(
      (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86_400_000,
    );
    const pick = games[dayOfYear % games.length];
    return { items: [pick], total: games.length, page: 1, pages: 1, daily: pick };
  }

  const [items, total] = await Promise.all([
    Game.find(query)
      .sort({ releaseDate: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Game.countDocuments(query),
  ]);

  return { items, total, page, pages: Math.ceil(total / limit) };
}

export async function getGameBySlug(slug: string) {
  const doc = await Game.findOne({ slug });
  if (!doc) throw notFound('Jogo não encontrado.');

  const reviews = await Review.find({ game: doc._id })
    .populate('author', 'username displayName')
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();

  return { game: doc, reviews };
}

export async function createGame(
  input: {
    title: string;
    description: string;
    story?: string;
    posterUrl?: string | null;
    coverUrl?: string | null;
    genres?: string[];
    platforms?: Platform[];
    releaseDate: string;
    developer?: string;
    publisher?: string;
  },
) {
  if (!input.title?.trim()) throw badRequest('Título é obrigatório.');

  const clash = await Game.findOne({ title: input.title.trim() }).lean();
  if (clash) throw conflict('Já existe um jogo com este título.');

  let slug = slugify(input.title);
  const slugClash = await Game.findOne({ slug }).lean();
  if (slugClash) slug = `${slug}-${Date.now().toString(36)}`;

  const doc = await Game.create({
    title: input.title.trim(),
    slug,
    description: input.description?.trim() ?? '',
    story: input.story ?? '',
    posterUrl: input.posterUrl ?? null,
    coverUrl: input.coverUrl ?? null,
    genres: input.genres ?? [],
    platforms: input.platforms ?? ['pc'],
    releaseDate: new Date(input.releaseDate),
    developer: input.developer ?? '',
    publisher: input.publisher ?? '',
  });
  return doc;
}

export async function createReview(
  authorId: string,
  input: {
    game: string;
    rating: number;
    text: string;
    pros?: string[];
    cons?: string[];
  },
) {
  if (input.rating < 1 || input.rating > 10) {
    throw badRequest('Nota deve estar entre 1 e 10.');
  }
  if (!input.text?.trim()) throw badRequest('Texto da review é obrigatório.');

  const game = await Game.findById(input.game);
  if (!game) throw notFound('Jogo não encontrado.');

  const existing = await Review.findOne({ game: game._id, author: authorId }).lean();
  if (existing) throw conflict('Você já avaliou este jogo.');

  const review = await Review.create({
    game: game._id,
    author: authorId,
    rating: input.rating,
    text: input.text.trim(),
    pros: input.pros ?? [],
    cons: input.cons ?? [],
  });

  // recalcula média denormalizada
  const { averageScore, count } = await computeAverage(game._id.toString());
  game.averageScore = averageScore;
  game.reviewsCount = count;
  await game.save();

  return review;
}

async function computeAverage(gameId: string) {
  const agg = await Review.aggregate([
    { $match: { game: new Types.ObjectId(gameId) } },
    { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  return { averageScore: agg[0] ? Math.round(agg[0].avg * 10) / 10 : 0, count: agg[0]?.count ?? 0 };
}

export function listPlatforms(): string[] {
  return [
    'pc',
    'ps5',
    'ps4',
    'xbox-series-x',
    'xbox-one',
    'switch',
    'mobile',
    'web',
  ];
}
