import { http } from './http';
import { withId, withIds } from './ids';
import type { ForumCategory, ThreadItem, ReplyItem } from '../types';

/**
 * Fórum — espelha /api/v1/forum.
 * Categorias/tópicos públicos; criar tópico, responder e votar exigem login.
 * `.lean()` traz `_id` → normalizamos para `id` (navegação, upvote, reply).
 */
export const forumApi = {
  categories: async () => {
    const res = await http.get<{ categories: ForumCategory[] }>('/api/v1/forum/categories');
    res.data.categories = withIds<ForumCategory>(res.data.categories);
    return res;
  },

  category: async (slug: string) => {
    const res = await http.get<{ category: ForumCategory; threads: ThreadItem[] }>(
      `/api/v1/forum/categories/${slug}`,
    );
    res.data.category = withId(res.data.category) as unknown as ForumCategory;
    res.data.threads = withIds<ThreadItem>(res.data.threads);
    return res;
  },

  thread: async (slug: string) => {
    const res = await http.get<{ thread: ThreadItem; replies: ReplyItem[] }>(
      `/api/v1/forum/threads/${slug}`,
    );
    res.data.thread = withId(res.data.thread) as unknown as ThreadItem;
    res.data.replies = withIds<ReplyItem>(res.data.replies) as ReplyItem[];
    return res;
  },

  createThread: async (input: { title: string; body: string; category: string; tags?: string[] }) => {
    const res = await http.post<{ thread: ThreadItem }>('/api/v1/forum/threads', input);
    res.data.thread = withId(res.data.thread) as unknown as ThreadItem;
    return res;
  },

  upvoteThread: (id: string) =>
    http.post<{ upvotes: number }>(`/api/v1/forum/threads/${id}/upvote`),

  addReply: async (input: { thread: string; body: string }) => {
    const res = await http.post<{ reply: ReplyItem }>('/api/v1/forum/replies', input);
    res.data.reply = withId(res.data.reply) as unknown as ReplyItem;
    return res;
  },

  upvoteReply: (id: string) =>
    http.post<{ upvotes: number }>(`/api/v1/forum/replies/${id}/upvote`),
};
