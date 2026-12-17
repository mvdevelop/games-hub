import { http } from './http';
import { withId, withIds } from './ids';
import type { GameItem, ReviewItem, Paginated } from '../types';

/**
 * Games + reviews — espelha /api/v1/games.
 * Listagem/detalhe públicos; reviews exigem login.
 * `.lean()` traz `_id` → normalizamos para `id` (chaves + payload de review).
 */
export const gamesApi = {
  list: async (filters?: {
    platform?: string;
    genre?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) => {
    const params = new URLSearchParams();
    if (filters?.platform) params.set('platform', filters.platform);
    if (filters?.genre) params.set('genre', filters.genre);
    if (filters?.search) params.set('search', filters.search);
    if (filters?.page) params.set('page', String(filters.page));
    if (filters?.limit) params.set('limit', String(filters.limit));
    const qs = params.toString();
    const res = await http.get<Paginated<GameItem>>(`/api/v1/games${qs ? `?${qs}` : ''}`);
    res.data.items = withIds<GameItem>(res.data.items);
    return res;
  },

  external: (filters?: { search?: string; limit?: number }) => {
    const params = new URLSearchParams();
    if (filters?.search) params.set('search', filters.search);
    if (filters?.limit) params.set('limit', String(filters.limit));
    const qs = params.toString();
    return http.get<Paginated<GameItem> & { source: 'igdb' }>(`/api/v1/games/external${qs ? `?${qs}` : ''}`);
  },

  bySlug: async (slug: string) => {
    const res = await http.get<{ game: GameItem; reviews: ReviewItem[] }>(
      `/api/v1/games/${slug}`,
    );
    res.data.game = withId(res.data.game);
    res.data.reviews = withIds<ReviewItem>(res.data.reviews);
    return res;
  },

  platforms: () => http.get<{ platforms: string[] }>('/api/v1/games/platforms'),

  createReview: (input: {
    game: string;
    rating: number;
    text: string;
    pros?: string[];
    cons?: string[];
  }) => http.post<{ review: ReviewItem }>('/api/v1/games/reviews', input),
};
