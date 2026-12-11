import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { GiGamepad, GiCompass, GiFire } from 'react-icons/gi';
import { FaStar } from 'react-icons/fa6';
import { gamesApi } from '../../services/games';
import { assetUrl } from '../../utils/markdown';
import type { GameItem, Paginated } from '../../types';

function GameCard({ item }: { item: GameItem }) {
  const { t } = useTranslation();
  return (
    <article className="group relative overflow-hidden rounded-2xl border border-zinc-300 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/60 transition-all duration-200 hover:-translate-y-1 hover:border-blue-500/50 hover:shadow-[0_20px_40px_rgba(0,0,0,0.25)]">
      <div className="relative aspect-[16/9] overflow-hidden bg-zinc-200 dark:bg-zinc-800">
        {item.posterUrl ? (
          <img
            src={assetUrl(item.posterUrl)}
            alt={`Capa de ${item.title}`}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <GiGamepad size={48} className="text-blue-400/50" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-zinc-900/40 to-transparent" />
        <div className="absolute left-4 top-4 flex flex-wrap gap-2">
          {item.genres.slice(0, 3).map((g) => (
            <span
              key={g}
              className="rounded-full border border-blue-500/40 bg-zinc-950/70 px-2.5 py-0.5 text-xs font-medium uppercase tracking-wide text-blue-300"
            >
              {g}
            </span>
          ))}
        </div>
      </div>

      <div className="p-5">
        <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-cyan-500">
          {item.developer}
        </p>
        <h3 className="mb-2 text-lg font-bold text-zinc-900 dark:text-white transition-colors group-hover:text-blue-500">
          {item.title}
        </h3>
        <p className="mb-4 line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400">{item.description}</p>

        <div className="mb-4 flex items-center gap-3 text-sm">
          {item.averageScore > 0 ? (
            <span className="inline-flex items-center gap-1 font-semibold text-yellow-400">
              <FaStar size={14} /> {item.averageScore}
            </span>
          ) : (
            <span className="text-zinc-500">—</span>
          )}
          <span className="text-zinc-500">
            {item.reviewsCount} {t('games.reviews')}
          </span>
          <span className="ml-auto text-xs text-zinc-500">
            {new Date(item.releaseDate).getFullYear()}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs text-zinc-500">{item.platforms.join(' · ')}</span>
          <Link
            to={`/games/${item.slug}`}
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90"
          >
            <GiFire size={16} />
            {t('games.seeWalkthrough')}
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function GamesList() {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const [data, setData] = useState<Paginated<GameItem> | null>(null);
  const [platforms, setPlatforms] = useState<string[]>([]);
  const [platform, setPlatform] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [apiOnline, setApiOnline] = useState(false);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    gamesApi
      .list({ platform, search: query || undefined })
      .then((res) => {
        if (!alive) return;
        setData(res.data);
        setApiOnline(true);
      })
      .catch(() => {
        if (!alive) return;
        setData(null);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [platform, query]);

  useEffect(() => {
    let alive = true;
    gamesApi
      .platforms()
      .then((res) => {
        if (alive) setPlatforms(res.data.platforms);
      })
      .catch(() => {
        /* offline — sem filtros */
      });
    return () => {
      alive = false;
    };
  }, []);

  const items = useMemo(() => data?.items ?? [], [data]);

  return (
    <div className="fade-in">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">
          <span className="bg-gradient-to-r from-blue-500 to-cyan-400 bg-clip-text text-transparent">
            {t('games.title')}
          </span>
        </h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          {t('games.subtitle')}
          {!apiOnline && <span className="ml-1 text-xs text-zinc-500">{t('games.demo')}</span>}
        </p>
      </header>

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative max-w-md flex-1">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('games.searchPlaceholder')}
            aria-label={t('games.searchPlaceholder')}
            className="w-full rounded-lg border border-zinc-400 dark:border-zinc-700 bg-white dark:bg-zinc-900 py-2.5 pl-10 pr-4 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <GiCompass className="absolute left-3 top-2.5 text-zinc-500" size={18} />
        </div>
        {platforms.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setPlatform(undefined)}
              className={`rounded-full px-3 py-1.5 text-xs transition-colors ${
                !platform
                  ? 'bg-blue-600 text-white'
                  : 'border border-zinc-400 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400'
              }`}
            >
              {t('games.allGames')}
            </button>
            {platforms.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPlatform(p)}
                className={`rounded-full px-3 py-1.5 text-xs transition-colors ${
                  platform === p
                    ? 'bg-blue-600 text-white'
                    : 'border border-zinc-400 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <div
            className="h-10 w-10 animate-spin rounded-full border-4 border-zinc-400 dark:border-zinc-700 border-t-blue-500"
            role="status"
            aria-label={t('games.loading')}
          />
        </div>
      ) : items.length === 0 ? (
        <p className="py-16 text-center text-zinc-600 dark:text-zinc-400">{t('games.empty')}</p>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <GameCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
