import { http } from './http';
import type { NewsItem, NewsDetail, Paginated } from '../types';

/**
 * Notícias — espelha /api/v1/news.
 * A lista é pública; o detalhe incrementa views no servidor.
 */
export const newsApi = {
  list: (filters?: { category?: string; tag?: string; page?: number; limit?: number }) => {
    const params = new URLSearchParams();
    if (filters?.category) params.set('category', filters.category);
    if (filters?.tag) params.set('tag', filters.tag);
    if (filters?.page) params.set('page', String(filters.page));
    if (filters?.limit) params.set('limit', String(filters.limit));
    const qs = params.toString();
    return http.get<Paginated<NewsItem>>(`/api/v1/news${qs ? `?${qs}` : ''}`);
  },

  bySlug: (slug: string) =>
    http.get<{ news: NewsDetail; related: NewsItem[] }>(`/api/v1/news/${slug}`),

  categories: () => http.get<{ categories: string[] }>('/api/v1/news/categories'),
};
