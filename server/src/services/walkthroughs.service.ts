import { Walkthrough } from '../models/Walkthrough.js';
import { Game } from '../models/Game.js';
import { slugify } from '../utils/slug.js';
import { badRequest, notFound } from '../utils/apiError.js';

export async function listWalkthroughs(filters: {
  game?: string;
  search?: string;
  page?: number;
  limit?: number;
}) {
  const page = Math.max(1, filters.page ?? 1);
  const limit = Math.min(50, Math.max(1, filters.limit ?? 20));

  const query: Record<string, unknown> = {};
  if (filters.game) query.game = filters.game;
  if (filters.search?.trim()) {
    query.title = { $regex: filters.search.trim(), $options: 'i' };
  }

  const [items, total] = await Promise.all([
    Walkthrough.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select('title slug game tags author views')
      .populate('game', 'title slug posterUrl')
      .populate('author', 'username displayName')
      .lean(),
    Walkthrough.countDocuments(query),
  ]);

  return { items, total, page, pages: Math.ceil(total / limit) };
}

export async function getWalkthroughBySlug(slug: string) {
  const doc = await Walkthrough.findOne({ slug }).populate(
    'game',
    'title slug posterUrl',
  );
  if (!doc) throw notFound('Detonado não encontrado.');

  doc.views += 1;
  await doc.save();

  const sameGame = await Walkthrough.find({
    game: doc.game,
    _id: { $ne: doc._id },
  })
    .limit(3)
    .select('title slug views')
    .lean();

  return { walkthrough: doc, sameGame };
}

export async function createWalkthrough(authorId: string, input: {
  title: string;
  body: string;
  game: string;
  tags?: string[];
}) {
  if (!input.title?.trim()) throw badRequest('Título é obrigatório.');
  if (!input.body?.trim()) throw badRequest('Conteúdo é obrigatório.');

  const game = await Game.findById(input.game);
  if (!game) throw notFound('Jogo não encontrado para o detonado.');

  let slug = slugify(input.title);
  const clash = await Walkthrough.findOne({ slug }).lean();
  if (clash) slug = `${slug}-${Date.now().toString(36)}`;

  const doc = await Walkthrough.create({
    title: input.title.trim(),
    slug,
    body: input.body,
    game: game._id,
    tags: input.tags ?? [],
    author: authorId,
  });
  return doc;
}

export async function deleteWalkthrough(slug: string, authorId: string, isAdmin: boolean) {
  const doc = await Walkthrough.findOne({ slug });
  if (!doc) throw notFound('Detonado não encontrado.');
  if (doc.author.toString() !== authorId && !isAdmin) {
    throw badRequest('Apenas o autor ou um admin pode excluir.');
  }
  await doc.deleteOne();
}
