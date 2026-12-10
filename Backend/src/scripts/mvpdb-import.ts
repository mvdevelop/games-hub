/**
 * Job opcional de importação de jogos via MVPDB (https://api.md4.gp).
 * Requer MVPDB_API_KEY no .env. Nunca bloqueia a aplicação —
 * jogos seedados funcionam sem ele.
 *
 * Uso: npm --prefix server run db:import
 */
import { connectDb, disconnectDb } from '../config/db.js';
import { Game } from '../models/Game.js';
import { env } from '../config/env.js';

const API = 'https://api.md4.gp';

interface MvpDbGame {
  id: number;
  name: string;
  slug: string;
  description: string;
  screenshot?: string | null;
  cover?: string | null;
  platforms: number[];
  developer: { name: string } | null;
  publisher: { name: string } | null;
  releasedate: string;
  genres: { name: string }[];
}

async function fetchGames(limit: number): Promise<MvpDbGame[]> {
  const res = await fetch(
    `${API}/api/games/popular?page=1&limit=${limit}`,
    { headers: { 'x-api-key': env.mvpdbApiKey } },
  );
  if (!res.ok) throw new Error(`MVPDB: ${res.status}`);
  const data = (await res.json()) as MvpDbGame[];
  return data;
}

const PLATFORM_MAP: Record<number, string> = {
  2: 'ps4',
  4: 'ps5',
  13: 'pc',
  14: 'xbox-one',
  35: 'xbox-series-x',
  3: 'switch',
};

async function main(): Promise<void> {
  if (!env.mvpdbApiKey) {
    console.log('[mvpdb] MVPDB_API_KEY ausente — nada a importar.');
    return;
  }

  await connectDb();
  try {
    const games = await fetchGames(50);
    let upserted = 0;

    for (const g of games) {
      const slug = g.slug ?? g.name.toLowerCase();
      const existing = await Game.findOne({ slug: g.slug }).lean();
      if (existing) continue;

      await Game.create({
        title: g.name,
        slug: g.slug,
        description: g.description,
        posterUrl: g.cover ?? g.screenshot ?? null,
        coverUrl: g.screenshot ?? null,
        genres: g.genres.map((x) => x.name),
        platforms: g.platforms.map((p) => PLATFORM_MAP[p]).filter(Boolean),
        releaseDate: g.releasedate ? new Date(g.releasedate).toISOString().slice(0, 10) : '2020-01-01',
        developer: g.developer?.name ?? '',
        publisher: g.publisher?.name ?? '',
        mvpdbId: String(g.id),
      });
      upserted += 1;
    }

    console.log(`[mvpdb] ${upserted} jogos importados.`);
  } finally {
    await disconnectDb();
  }
}

main().catch((err) => {
  console.error('[mvpdb] erro:', err);
  process.exit(1);
});
