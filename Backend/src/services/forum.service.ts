import { Types } from 'mongoose';
import { ForumCategory } from '../models/ForumCategory.js';
import { Thread } from '../models/Thread.js';
import { Reply } from '../models/Reply.js';
import { slugify } from '../utils/slug.js';
import { badRequest, notFound } from '../utils/apiError.js';

// ---------------------------------------------------------------------------
// Categorias
// ---------------------------------------------------------------------------

export function listCategories() {
  return ForumCategory.find().sort({ sortOrder: 1, name: 1 });
}

export async function getCategoryBySlug(slug: string) {
  const category = await ForumCategory.findOne({ slug });
  if (!category) throw notFound('Categoria não encontrada.');

  const threads = await Thread.find({ category: category._id })
    .sort({ pinned: -1, lastReplyAt: -1 })
    .select('title slug author body tags upvotesCount repliesCount views pinned locked lastReplyAt')
    .populate('author', 'username displayName')
    .lean();

  return { category, threads };
}

// ---------------------------------------------------------------------------
// Threads
// ---------------------------------------------------------------------------

export async function createThread(authorId: string, input: {
  title: string;
  body: string;
  category: string;
  tags?: string[];
}) {
  if (!input.title?.trim()) throw badRequest('Título é obrigatório.');
  if (!input.body?.trim()) throw badRequest('Conteúdo é obrigatório.');

  const category = await ForumCategory.findById(input.category);
  if (!category) throw notFound('Categoria do fórum não encontrada.');

  let slug = slugify(input.title);
  const clash = await Thread.findOne({ slug }).lean();
  if (clash) slug = `${slug}-${Date.now().toString(36)}`;

  return Thread.create({
    title: input.title.trim(),
    slug,
    category: category._id,
    author: authorId,
    body: input.body,
    tags: input.tags ?? [],
    lastReplyAt: new Date(),
  });
}

export async function getThreadBySlug(slug: string) {
  const thread = await Thread.findOne({ slug }).populate(
    'author',
    'username displayName',
  );
  if (!thread) throw notFound('Tópico não encontrado.');

  thread.views += 1;
  await thread.save();

  const replies = await Reply.find({ thread: thread._id })
    .sort({ createdAt: 1 })
    .populate('author', 'username displayName')
    .lean();

  return { thread, replies };
}

async function toggleUpvoteThread(threadId: string, userId: string) {
  const thread = await Thread.findById(threadId);
  if (!thread) throw notFound('Tópico não encontrado.');

  const userOid = new Types.ObjectId(userId);
  const already = thread.upvotes.some((id) => id.toString() === userId);
  if (already) {
    thread.upvotes = thread.upvotes.filter((id) => id.toString() !== userId);
  } else {
    thread.upvotes.push(userOid);
  }
  thread.upvotesCount = thread.upvotes.length;
  await thread.save();
  return thread.upvotesCount;
}

export async function upvoteThread(threadId: string, userId: string): Promise<number> {
  return toggleUpvoteThread(threadId, userId);
}

export async function addReply(
  authorId: string,
  input: { thread: string; body: string },
) {
  if (!input.body?.trim()) throw badRequest('Resposta não pode ser vazia.');

  const thread = await Thread.findById(input.thread);
  if (!thread) throw notFound('Tópico não encontrado.');
  if (thread.locked) {
    throw badRequest('Tópico bloqueado — sem novas respostas.');
  }

  const reply = await Reply.create({
    thread: thread._id,
    author: authorId,
    body: input.body.trim(),
  });

  thread.repliesCount += 1;
  thread.lastReplyAt = new Date();
  await thread.save();

  return reply;
}

export async function upvoteReply(replyId: string, userId: string): Promise<number> {
  const reply = await Reply.findById(replyId);
  if (!reply) throw notFound('Resposta não encontrada.');

  const userOid = new Types.ObjectId(userId);
  const already = reply.upvotes.some((id) => id.toString() === userId);
  if (already) {
    reply.upvotes = reply.upvotes.filter((id) => id.toString() !== userId);
  } else {
    reply.upvotes.push(userOid);
  }
  reply.upvotesCount = reply.upvotes.length;
  await reply.save();
  return reply.upvotesCount;
}

// ---------------------------------------------------------------------------
// Moderação (admin)
// ---------------------------------------------------------------------------

export async function setThreadModeration(
  threadId: string,
  input: { pinned?: boolean; locked?: boolean; flagged?: boolean },
) {
  const thread = await Thread.findById(threadId);
  if (!thread) throw notFound('Tópico não encontrado.');

  if (input.pinned !== undefined) thread.pinned = input.pinned;
  if (input.locked !== undefined) thread.locked = input.locked;
  if (input.flagged !== undefined) thread.flagged = input.flagged;

  await thread.save();
  return thread;
}

export async function deleteThread(threadId: string, isAdmin: boolean, authorId: string) {
  const thread = await Thread.findById(threadId);
  if (!thread) throw notFound('Tópico não encontrado.');
  if (!isAdmin && thread.author.toString() !== authorId) {
    throw badRequest('Apenas o autor ou um admin pode excluir.');
  }
  await Reply.deleteMany({ thread: thread._id });
  await thread.deleteOne();
}

export async function deleteReply(replyId: string, isAdmin: boolean, authorId: string) {
  const reply = await Reply.findById(replyId);
  if (!reply) throw notFound('Resposta não encontrada.');
  if (!isAdmin && reply.author.toString() !== authorId) {
    throw badRequest('Apenas o autor ou um admin pode excluir.');
  }

  const thread = await Thread.findById(reply.thread);
  if (thread) {
    thread.repliesCount = Math.max(0, thread.repliesCount - 1);
    await thread.save();
  }
  await reply.deleteOne();
}
