import { env } from '../config/env.js';

interface IgdbGame {
  id: number;
  name?: string;
  slug?: string;
  summary?: string;
  first_release_date?: number;
  cover?: { url?: string };
  genres?: { name: string }[];
  platforms?: { name: string }[];
  involved_companies?: { company?: { name?: string }; developer?: boolean; publisher?: boolean }[];
}

export interface ExternalGame {
  id: string;
  title: string;
  slug: string;
  description: string;
  story: string;
  posterUrl: string | null;
  coverUrl: string | null;
  genres: string[];
  platforms: string[];
  releaseDate: string;
  developer: string;
  publisher: string;
  averageScore: number;
  reviewsCount: number;
}

const cache = new Map<string, { expiresAt: number; data: ExternalGame[] }>();
const CACHE_TTL_MS = 5 * 60 * 1000;

function imageUrl(url?: string): string | null {
  if (!url) return null;
  return `https:${url.replace('t_thumb', 't_cover_big')}`;
}

function mapGame(game: IgdbGame): ExternalGame {
  const companies = game.involved_companies ?? [];
  const developer = companies.find((item) => item.developer)?.company?.name ?? '';
  const publisher = companies.find((item) => item.publisher)?.company?.name ?? '';
  const releaseDate = game.first_release_date
    ? new Date(game.first_release_date * 1000).toISOString()
    : new Date(0).toISOString();
  const cover = imageUrl(game.cover?.url);

  return {
    id: `igdb-${game.id}`,
    title: game.name ?? 'Jogo sem título',
    slug: game.slug ?? `igdb-${game.id}`,
    description: game.summary ?? 'Descrição ainda não disponível.',
    story: game.summary ?? '',
    posterUrl: cover,
    coverUrl: cover,
    genres: (game.genres ?? []).map((genre) => genre.name),
    platforms: (game.platforms ?? []).map((platform) => platform.name),
    releaseDate,
    developer,
    publisher,
    averageScore: 0,
    reviewsCount: 0,
  };
}

export function igdbConfigured(): boolean {
  return Boolean(env.igdbClientId && env.igdbAccessToken);
}

export async function listIgdbGames(input: { search?: string; limit?: number }): Promise<ExternalGame[]> {
  if (!igdbConfigured()) throw new Error('IGDB não configurada.');

  const limit = Math.min(50, Math.max(1, input.limit ?? 20));
  const search = input.search?.trim() ?? '';
  if (search.length > 120) throw new Error('Busca muito longa.');
  const cacheKey = `${search}:${limit}`;
  const cached = cache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) return cached.data;

  const query = [
    `fields name,slug,summary,first_release_date,cover.url,genres.name,platforms.name,involved_companies.company.name,involved_companies.developer,involved_companies.publisher;`,
    search ? `search "${search.replace(/["\\]/g, '')}";` : 'where cover != null;',
    'sort popularity desc;',
    `limit ${limit};`,
  ].join(' ');

  const response = await fetch(`${env.igdbApiUrl}/games`, {
    method: 'POST',
    headers: {
      'Client-ID': env.igdbClientId,
      Authorization: `Bearer ${env.igdbAccessToken}`,
      Accept: 'application/json',
      'Content-Type': 'text/plain',
    },
    body: query,
  });

  if (!response.ok) throw new Error(`IGDB respondeu ${response.status}.`);
  const data = (await response.json()) as IgdbGame[];
  const games = data.map(mapGame);
  cache.set(cacheKey, { expiresAt: Date.now() + CACHE_TTL_MS, data: games });
  return games;
}
