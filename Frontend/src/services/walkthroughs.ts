import { http } from './http';
import { assetUrl } from '../utils/markdown';
import type { Walkthrough, WalkthroughDetail } from '../types';

/**
 * Catálogo estático de detonados — espelha `Frontend/public/games-content/`.
 * Funcionam sem backend/Mongo (dev imediato) e servem de fallback quando a
 * API está offline. O markdown e o PDF são servidos como estáticos pelo Vite.
 */
export const STATIC_WALKTHROUGHS: Omit<Walkthrough, 'author'>[] = [
  {
    id: 'nun01-ps2',
    slug: 'detonado-naruto-ultimate-ninja-1-ps2',
    title: 'Detonado Completo: Naruto Ultimate Ninja 1 (PS2)',
    game: 'Naruto Ultimate Ninja 1',
    description:
      'Guia definitivo do fighter de 2003 da CyberConnect2: história campo a campo, roster de 22 personagens, jutsus e checklist de 100%.',
    tags: ['naruto', 'ps2', 'fighter'],
    views: 1000,
    markdown: '',
    assets: {
      poster: '/games-content/naruto/nun01-ps2/nun-001.jpg',
      cover: '/games-content/naruto/nun01-ps2/nun-002.jpg',
      pdf: '/games-content/naruto/nun01-ps2/detonado-nun01-ps2.pdf',
      markdownPath: '/games-content/naruto/nun01-ps2/walkthrough.md',
    },
  },
  {
    id: 'nun02-ps2',
    slug: 'detonado-naruto-ultimate-ninja-2-ps2',
    title: 'Detonado Completo: Naruto Ultimate Ninja 2 (PS2)',
    game: 'Naruto Ultimate Ninja 2',
    description:
      'Sequência de 2004: Exame Chunin, Invasão de Konoha, Busca por Tsunade e o Vale do Fim. Estratégias avançadas e checklist de 100%.',
    tags: ['naruto', 'ps2', 'fighter'],
    views: 800,
    markdown: '',
    assets: {
      poster: '/games-content/naruto/nun02-ps2/nun02-001.jpg',
      cover: '/games-content/naruto/nun02-ps2/nun02-002.jpg',
      pdf: '/games-content/naruto/nun02-ps2/detonado-nun02-ps2.pdf',
      markdownPath: '/games-content/naruto/nun02-ps2/walkthrough.md',
    },
  },
];

async function fetchMarkdown(path: string): Promise<string> {
  try {
    const res = await fetch(assetUrl(path), { cache: 'no-store' });
    return res.ok ? res.text() : '';
  } catch {
    return '';
  }
}

const seedAuthor = { id: 'seed', username: 'games-hub', displayName: 'Games-Hub' };

export const walkthroughsApi = {
  /** Backend monta as rotas em /api/v1 (dev: proxy do Vite → :3000). */
  list: () => http.get<{ items: Walkthrough[] }>('/api/v1/walkthroughs'),

  get: (slug: string) => http.get<{ walkthrough: WalkthroughDetail }>(`/api/v1/walkthroughs/${slug}`),

  /** Busca via API; se o backend estiver offline (ou responder HTML), cai no catálogo estático. */
  async getWithFallback(slug: string): Promise<{ item: WalkthroughDetail; source: 'api' | 'static' }> {
    try {
      const res = await this.get(slug);
      // em dev sem backend, o Vite devolve o index.html (200) — valida o shape
      if (!res.data?.walkthrough) throw new Error('API indisponível');
      return { item: res.data.walkthrough, source: 'api' };
    } catch {
      const found = STATIC_WALKTHROUGHS.find((w) => w.slug === slug);
      if (!found) throw new Error(`Detonado não encontrado: ${slug}`);

      const markdown =
        (await fetchMarkdown(found.assets.markdownPath)) ||
        found.markdown ||
        `# ${found.title}\n\nConteúdo em breve.`;

      return { item: { ...found, author: seedAuthor, markdown }, source: 'static' };
    }
  },

  /** Lista via API; fallback estático carrega os markdowns de `public/`. */
  async listWithFallback(): Promise<{ items: Walkthrough[]; source: 'api' | 'static' }> {
    try {
      const res = await this.list();
      // em dev sem backend, o Vite devolve o index.html (200) — valida o shape
      if (!Array.isArray(res.data?.items)) throw new Error('API indisponível');
      return { items: res.data.items, source: 'api' };
    } catch {
      const items: Walkthrough[] = await Promise.all(
        STATIC_WALKTHROUGHS.map(async (w) => {
          const markdown = await fetchMarkdown(w.assets.markdownPath);
          return { ...w, author: seedAuthor, markdown };
        }),
      );
      return { items, source: 'static' };
    }
  },
};
