import { http } from './http';
import { withId, withIds } from './ids';
import type { NewsItem, NewsDetail, Paginated } from '../types';

type WithId = { id: string };

/**
 * Notícias — espelha /api/v1/news.
 * A lista é pública; o detalhe incrementa views no servidor.
 * Os `.lean()` do backend trazem `_id`, então normalizamos para `id`.
 */
export const newsApi = {
  list: async (filters?: {
    category?: string;
    tag?: string;
    page?: number;
    limit?: number;
  }) => {
    const params = new URLSearchParams();
    if (filters?.category) params.set('category', filters.category);
    if (filters?.tag) params.set('tag', filters.tag);
    if (filters?.page) params.set('page', String(filters.page));
    if (filters?.limit) params.set('limit', String(filters.limit));
    const qs = params.toString();
    const res = await http.get<Paginated<NewsItem & WithId> & { items: NewsItem[] }>(
      `/api/v1/news${qs ? `?${qs}` : ''}`,
    );
    res.data.items = withIds<NewsItem>(res.data.items) as unknown as NewsItem[];
    return res;
  },

  bySlug: async (slug: string) => {
    const res = await http.get<{ news: NewsDetail; related: NewsItem[] }>(
      `/api/v1/news/${slug}`,
    );
    res.data.news = withId(res.data.news) as unknown as NewsDetail;
    res.data.related = withIds<NewsItem>(res.data.related);
    return res;
  },

  categories: () => http.get<{ categories: string[] }>('/api/v1/news/categories'),
};
