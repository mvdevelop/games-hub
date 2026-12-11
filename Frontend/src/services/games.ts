import { http } from './http';
import type { GameItem, ReviewItem, Paginated } from '../types';

/**
 * Games + reviews — espelha /api/v1/games.
 * Listagem e detalhe são públicos; reviews exigem login.
 */
export const gamesApi = {
  list: (filters?: { platform?: string; genre?: string; search?: string; page?: number; limit?: number }) => {
    const params = new URLSearchParams();
    if (filters?.platform) params.set('platform', filters.platform);
    if (filters?.genre) params.set('genre', filters.genre);
    if (filters?.search) params.set('search', filters.search);
    if (filters?.page) params.set('page', String(filters.page));
    if (filters?.limit) params.set('limit', String(filters.limit));
    const qs = params.toString();
    return http.get<Paginated<GameItem>>(`/api/v1/games${qs ? `?${qs}` : ''}`);
  },

  bySlug: (slug: string) =>
    http.get<{ game: GameItem; reviews: ReviewItem[] }>(`/api/v1/games/${slug}`),

  platforms: () => http.get<{ platforms: string[] }>('/api/v1/games/platforms'),

  createReview: (input: {
    game: string;
    rating: number;
    text: string;
    pros?: string[];
    cons?: string[];
  }) => http.post<{ review: ReviewItem }>('/api/v1/games/reviews', input),
};
