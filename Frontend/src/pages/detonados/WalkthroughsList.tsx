import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { GiFire, GiCompass, GiScrollUnfurled } from 'react-icons/gi';
import { walkthroughsApi } from '../../services/walkthroughs';
import { assetUrl } from '../../utils/markdown';
import type { Walkthrough } from '../../types';

function WalkthroughCard({ item }: { item: Walkthrough }) {
  const { t } = useTranslation();
  return (
    <article className="group relative overflow-hidden rounded-2xl border border-zinc-300 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900/70 transition-all duration-200 hover:-translate-y-1 hover:border-blue-500/50 hover:shadow-[0_20px_40px_rgba(0,0,0,0.45)]">
      <div className="relative aspect-[16/9] overflow-hidden">
        <img
          src={assetUrl(item.assets.cover)}
          alt={`${t('walkthroughs.coverOf')} ${item.game}`}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = 'none';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-zinc-900/40 to-transparent" />
        <div className="absolute left-4 top-4 flex gap-2">
          {item.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-blue-500/40 bg-zinc-50/70 dark:bg-zinc-950/70 px-2.5 py-0.5 text-xs font-medium uppercase tracking-wide text-blue-300"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      <div className="p-5">
        <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-cyan-400">
          {item.game}
        </p>
        <h3 className="mb-2 text-lg font-bold text-zinc-900 dark:text-white transition-colors group-hover:text-blue-400">
          {item.title}
        </h3>
        <p className="mb-4 line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400">{item.description}</p>

        <div className="flex items-center justify-between">
          <Link
            to={`/detonados/${item.slug}`}
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2 text-sm font-semibold text-zinc-900 dark:text-white transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
          >
            <GiFire size={16} />
            {t('walkthroughs.openGuide')}
          </Link>
          <a
            href={assetUrl(item.assets.pdf)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm text-zinc-600 dark:text-zinc-400 transition-colors hover:text-cyan-400"
            aria-label={t('walkthroughs.downloadPdfAria', { title: item.title })}
          >
            <GiScrollUnfurled size={16} />
            PDF
          </a>
        </div>
      </div>
    </article>
  );
}

export default function WalkthroughsList() {
  const { t } = useTranslation();
  const [items, setItems] = useState<Walkthrough[]>([]);
  const [source, setSource] = useState<'api' | 'static'>('static');
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  useEffect(() => {
    let alive = true;
    void walkthroughsApi.listWithFallback().then(({ items, source }) => {
      if (!alive) return;
      setItems(items);
      setSource(source);
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const safeItems = Array.isArray(items) ? items : [];
    const q = query.trim().toLowerCase();
    if (!q) return safeItems;
    return safeItems.filter(
      (w) =>
        w.title.toLowerCase().includes(q) ||
        w.game.toLowerCase().includes(q) ||
        w.tags.some((tag) => tag.toLowerCase().includes(q)),
    );
  }, [items, query]);

  return (
    <div className="fade-in">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">
          <span className="bg-gradient-to-r from-blue-500 to-cyan-400 bg-clip-text text-transparent">
            {t('walkthroughs.title')}
          </span>
        </h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          {t('walkthroughs.subtitle')}
          {source === 'static' && (
            <span className="ml-1 text-xs text-zinc-500 dark:text-zinc-500">{t('walkthroughs.demo')}</span>
          )}
        </p>
      </header>

      <div className="relative mb-8 max-w-md">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('walkthroughs.searchPlaceholder')}
          aria-label={t('walkthroughs.searchPlaceholder')}
          className="w-full rounded-lg border border-zinc-400 dark:border-zinc-700 bg-white dark:bg-zinc-900 py-2.5 pl-10 pr-4 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <GiCompass className="absolute left-3 top-2.5 text-zinc-500 dark:text-zinc-500" size={18} />
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <div
            className="h-10 w-10 animate-spin rounded-full border-4 border-zinc-400 dark:border-zinc-700 border-t-blue-500"
            role="status"
            aria-label={t('walkthroughs.loading')}
          />
        </div>
      ) : filtered.length === 0 ? (
        <p className="py-16 text-center text-zinc-600 dark:text-zinc-400">
          {query ? t('walkthroughs.emptyFor', { query }) : t('walkthroughs.empty')}
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <WalkthroughCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
