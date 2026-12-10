import { News } from '../models/News.js';
import { slugify } from '../utils/slug.js';
import { badRequest, notFound } from '../utils/apiError.js';

export interface NewsListFilters {
  category?: string;
  tag?: string;
  featured?: boolean;
  page?: number;
  limit?: number;
}

export async function listNews(filters: NewsListFilters) {
  const page = Math.max(1, filters.page ?? 1);
  const limit = Math.min(50, Math.max(1, filters.limit ?? 20));

  const query = {
    ...(filters.category ? { category: filters.category } : {}),
    ...(filters.tag ? { tags: filters.tag } : {}),
    ...(filters.featured !== undefined ? { featured: filters.featured } : {}),
    // só publica notícias com data de publicação no passado
    publishedAt: { $lte: new Date() },
  };

  const [items, total] = await Promise.all([
    News.find(query)
      .sort({ featured: -1, publishedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select('title slug excerpt imageUrl category tags featured publishedAt author')
      .populate('author', 'username displayName')
      .lean(),
    News.countDocuments(query),
  ]);

  return { items, total, page, pages: Math.ceil(total / limit) };
}

export async function getNewsBySlug(slug: string) {
  const doc = await News.findOne({ slug }).populate('author', 'username displayName');
  if (!doc) throw notFound('Notícia não encontrada.');

  // incrementa views
  doc.views += 1;
  await doc.save();

  const related = await News.find({
    category: doc.category,
    _id: { $ne: doc._id },
    publishedAt: { $lte: new Date() },
  })
    .sort({ publishedAt: -1 })
    .limit(3)
    .select('title slug excerpt imageUrl publishedAt')
    .lean();

  return { news: doc, related };
}

export async function createNews(
  authorId: string,
  input: {
    title: string;
    excerpt: string;
    body: string;
    category: string;
    tags?: string[];
    imageUrl?: string | null;
    featured?: boolean;
  },
) {
  if (!input.title?.trim()) throw badRequest('Título é obrigatório.');
  if (!input.category?.trim()) throw badRequest('Categoria é obrigatória.');

  let slug = slugify(input.title);
  // evita colisão
  const clash = await News.findOne({ slug }).lean();
  if (clash) slug = `${slug}-${Date.now().toString(36)}`;

  const doc = await News.create({
    title: input.title.trim(),
    slug,
    excerpt: input.excerpt?.trim() ?? '',
    body: input.body,
    category: input.category.trim(),
    tags: input.tags ?? [],
    imageUrl: input.imageUrl ?? null,
    featured: input.featured ?? false,
    author: authorId,
  });
  return doc;
}

export async function updateNews(
  slug: string,
  authorId: string,
  input: {
    title?: string;
    excerpt?: string;
    body?: string;
    category?: string;
    tags?: string[];
    imageUrl?: string | null;
    featured?: boolean;
  },
) {
  const doc = await News.findOne({ slug });
  if (!doc) throw notFound('Notícia não encontrada.');
  if (doc.author.toString() !== authorId) {
    throw badRequest('Você só pode editar suas próprias notícias.');
  }

  if (input.title !== undefined) doc.title = input.title.trim();
  if (input.excerpt !== undefined) doc.excerpt = input.excerpt.trim();
  if (input.body !== undefined) doc.body = input.body;
  if (input.category !== undefined) doc.category = input.category.trim();
  if (input.tags !== undefined) doc.tags = input.tags;
  if (input.imageUrl !== undefined) doc.imageUrl = input.imageUrl;
  if (input.featured !== undefined) doc.featured = input.featured;

  await doc.save();
  return doc;
}

export async function deleteNews(slug: string, authorId: string, isAdmin: boolean) {
  const doc = await News.findOne({ slug });
  if (!doc) throw notFound('Notícia não encontrada.');
  if (doc.author.toString() !== authorId && !isAdmin) {
    throw badRequest('Apenas o autor ou um admin pode excluir.');
  }
  await doc.deleteOne();
}

export function listCategories() {
  return News.distinct('category');
}
