import { http } from './http';
import type { ForumCategory, ThreadItem, ReplyItem } from '../types';

/**
 * Fórum — espelha /api/v1/forum.
 * Categorias e tópicos são públicos; criar tópico, responder e votar
 * exigem login. Moderação é exclusiva de admin.
 */
export const forumApi = {
  categories: () => http.get<{ categories: ForumCategory[] }>('/api/v1/forum/categories'),

  category: (slug: string) =>
    http.get<{ category: ForumCategory; threads: ThreadItem[] }>(`/api/v1/forum/categories/${slug}`),

  thread: (slug: string) =>
    http.get<{ thread: ThreadItem; replies: ReplyItem[] }>(`/api/v1/forum/threads/${slug}`),

  createThread: (input: { title: string; body: string; category: string; tags?: string[] }) =>
    http.post<{ thread: ThreadItem }>('/api/v1/forum/threads', input),

  upvoteThread: (id: string) =>
    http.post<{ upvotes: number }>(`/api/v1/forum/threads/${id}/upvote`),

  addReply: (input: { thread: string; body: string }) =>
    http.post<{ reply: ReplyItem }>('/api/v1/forum/replies', input),

  upvoteReply: (id: string) =>
    http.post<{ upvotes: number }>(`/api/v1/forum/replies/${id}/upvote`),
};
