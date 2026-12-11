import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { GiNewspaper, GiCompass } from 'react-icons/gi';
import { FaStar } from 'react-icons/fa6';
import { newsApi } from '../../services/news';
import { assetUrl } from '../../utils/markdown';
import type { NewsItem, Paginated } from '../../types';

function NewsCard({ item, featured }: { item: NewsItem; featured?: boolean }) {
  const { t } = useTranslation();
  return (
    <article
      className={`group relative overflow-hidden rounded-2xl border bg-white/60 dark:bg-zinc-900/60 transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_20px_40px_rgba(0,0,0,0.25)] ${
        featured ? 'border-blue-500/40' : 'border-zinc-300 dark:border-zinc-800 hover:border-blue-500/50'
      }`}
    >
      <div className="relative aspect-[16/9] overflow-hidden bg-zinc-200 dark:bg-zinc-800">
        {item.imageUrl ? (
          <img
            src={assetUrl(item.imageUrl)}
            alt={item.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <GiNewspaper size={48} className="text-blue-400/50" />
          </div>
        )}
        <div className="absolute left-4 top-4 flex gap-2">
          {item.featured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-600 px-2.5 py-0.5 text-xs font-semibold text-white">
              <FaStar size={11} /> {t('news.featured')}
            </span>
          )}
          <span className="rounded-full border border-blue-500/40 bg-zinc-50/70 dark:bg-zinc-950/70 px-2.5 py-0.5 text-xs font-medium uppercase tracking-wide text-blue-400">
            {item.category}
          </span>
        </div>
      </div>

      <div className="p-5">
        <h3 className="mb-2 text-lg font-bold text-zinc-900 dark:text-white transition-colors group-hover:text-blue-500">
          {item.title}
        </h3>
        <p className="mb-4 line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400">{item.excerpt}</p>
        <div className="flex items-center justify-between">
          <span className="text-xs text-zinc-500">
            {t('news.by')} {item.author?.displayName ?? item.author?.username} ·{' '}
            {new Date(item.publishedAt).toLocaleDateString('pt-BR')}
          </span>
          <Link
            to={`/news/${item.slug}`}
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90"
          >
            {t('news.readMore')}
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function NewsList() {
  const { t } = useTranslation();
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState<Paginated<NewsItem> | null>(null);
  const [loading, setLoading] = useState(true);
  const [apiOnline, setApiOnline] = useState(false);
  const category = params.get('category') ?? undefined;

  useEffect(() => {
    let alive = true;
    setLoading(true);
    newsApi
      .list({ category })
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
  }, [category]);

  const featured = useMemo(() => data?.items.filter((n) => n.featured) ?? [], [data]);
  const rest = useMemo(() => data?.items.filter((n) => !n.featured) ?? [], [data]);

  return (
    <div className="fade-in">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">
          <span className="bg-gradient-to-r from-blue-500 to-cyan-400 bg-clip-text text-transparent">
            {t('news.title')}
          </span>
        </h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          {t('news.subtitle')}
          {!apiOnline && <span className="ml-1 text-xs text-zinc-500">{t('news.demo')}</span>}
        </p>
      </header>

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <div
            className="h-10 w-10 animate-spin rounded-full border-4 border-zinc-400 dark:border-zinc-700 border-t-blue-500"
            role="status"
            aria-label={t('news.loading')}
          />
        </div>
      ) : !data ? (
        // API offline — estado vazio claro
        <div className="py-24 text-center">
          <GiNewspaper size={48} className="mx-auto mb-3 text-zinc-400 dark:text-zinc-600" />
          <p className="text-zinc-600 dark:text-zinc-400">{t('news.empty')}</p>
        </div>
      ) : (
        <div className="space-y-10">
          {featured.length > 0 && (
            <section>
              <h2 className="mb-4 text-xl font-bold text-zinc-900 dark:text-white">{t('news.featured')}</h2>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                {featured.map((n) => (
                  <NewsCard key={n.id} item={n} featured />
                ))}
              </div>
            </section>
          )}

          {rest.length > 0 && (
            <section>
              <h2 className="mb-4 text-xl font-bold text-zinc-900 dark:text-white">{t('news.allNews')}</h2>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {rest.map((n) => (
                  <NewsCard key={n.id} item={n} />
                ))}
              </div>
            </section>
          )}

          {data.items.length === 0 && (
            <p className="py-16 text-center text-zinc-600 dark:text-zinc-400">{t('news.empty')}</p>
          )}
        </div>
      )}

      {/* Filtro por categoria (se houver API) */}
      {apiOnline && (
        <div className="mt-8 flex items-center gap-2">
          <GiCompass size={16} className="text-blue-400" />
          <button
            type="button"
            onClick={() => setParams({})}
            className={`rounded-full px-3 py-1 text-xs transition-colors ${
              !category
                ? 'bg-blue-600 text-white'
                : 'border border-zinc-400 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400'
            }`}
          >
            {t('games.allGames')}
          </button>
          <button
            type="button"
            onClick={() => setParams({ category: 'esports' })}
            className={`rounded-full px-3 py-1 text-xs transition-colors ${
              category === 'esports'
                ? 'bg-blue-600 text-white'
                : 'border border-zinc-400 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400'
            }`}
          >
            esports
          </button>
        </div>
      )}
    </div>
  );
}
