import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { GiScrollUnfurled, GiFire, GiWorld, GiTrophy, GiReturnArrow } from 'react-icons/gi';
import { walkthroughsApi } from '../../services/walkthroughs';
import { assetUrl, parseToc } from '../../utils/markdown';
import MarkdownBody from '../../components/MarkdownBody';
import type { WalkthroughDetail } from '../../types';
import { Badge, Button, Card, EmptyState, Skeleton } from '../../components/ui';
import { FaArrowLeft, FaDownload, FaBookOpen } from 'react-icons/fa6';
import { useState } from 'react';

function DetailSkeleton() {
  return (
    <div className="space-y-8" role="status" aria-label="Carregando detonado">
      <Skeleton className="h-5 w-40" />
      <Card className="overflow-hidden p-0">
        <Skeleton className="h-64 rounded-none sm:h-80" />
        <div className="space-y-4 p-6"><Skeleton className="h-4 w-32" /><Skeleton className="h-10 w-4/5" /><Skeleton className="h-5 w-full" /><Skeleton className="h-5 w-2/3" /></div>
      </Card>
    </div>
  );
}

export default function WalkthroughDetail() {
  const { t } = useTranslation();
  const { slug = '' } = useParams<{ slug: string }>();
  const [item, setItem] = useState<WalkthroughDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(null);
    window.scrollTo(0, 0);
    walkthroughsApi
      .getWithFallback(slug)
      .then(({ item: data }) => {
        if (!alive) return;
        setItem(data);
        setLoading(false);
      })
      .catch((err: Error) => {
        if (!alive) return;
        setError(err.message);
        setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [slug]);

  const toc = useMemo(() => (item ? parseToc(item.markdown) : []), [item]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div
          className="h-10 w-10 animate-spin rounded-full border-4 border-zinc-400 dark:border-zinc-700 border-t-blue-500"
          role="status"
          aria-label={t('walkthroughs.loadingDetail')}
        />
      </div>
    );
  }

  if (error || !item) {
    return (
      <section className="py-24 text-center">
        <h1 className="mb-2 text-2xl font-bold text-zinc-900 dark:text-white">{t('walkthroughs.notFoundTitle')}</h1>
        <p className="mb-6 text-zinc-600 dark:text-zinc-400">{error ?? t('walkthroughs.notFoundMsg')}</p>
        <Link
          to="/detonados"
          className="inline-flex items-center gap-2 rounded-lg bg-zinc-200 dark:bg-zinc-800 px-4 py-2 text-sm text-zinc-900 dark:text-white transition-colors hover:bg-zinc-300 dark:hover:bg-zinc-700"
        >
          <GiReturnArrow size={16} />
          {t('walkthroughs.allWalkthroughs')}
        </Link>
      </section>
    );
  }

  return (
    <div className="fade-in">
      <Link
        to="/detonados"
        className="mb-6 inline-flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400 transition-colors hover:text-zinc-900 dark:hover:text-white"
      >
        <GiReturnArrow size={16} />
        {t('walkthroughs.allWalkthroughs')}
      </Link>

      {/* Hero */}
      <div className="relative mb-10 overflow-hidden rounded-2xl border border-zinc-300 dark:border-zinc-800">
        <div className="relative h-72 w-full bg-white dark:bg-zinc-900">
          <img
            src={assetUrl(item.assets.cover)}
            alt={`${t('walkthroughs.coverOf')} ${item.game}`}
            className="h-full w-full object-cover opacity-70"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-white/85 via-white/50 to-transparent dark:from-zinc-950 dark:via-zinc-950/60 dark:to-zinc-950/20" />
        </div>
        <div className="relative -mt-20 px-6 pb-6">
          <div className="mb-3 flex flex-wrap gap-2">
            {item.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-blue-500/40 bg-zinc-50/80 dark:bg-zinc-950/80 px-2.5 py-0.5 text-xs font-medium uppercase tracking-wide text-blue-300"
              >
                {tag}
              </span>
            ))}
          </div>
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-white md:text-4xl">{item.title}</h1>
          <p className="mt-2 max-w-3xl text-zinc-600 dark:text-zinc-400">{item.description}</p>

          <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-zinc-600 dark:text-zinc-400">
            <span className="inline-flex items-center gap-1.5">
              <GiFire size={16} className="text-blue-400" /> {item.game}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <GiWorld size={16} className="text-cyan-400" /> {item.views.toLocaleString()} {t('walkthroughs.visits')}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <GiTrophy size={16} className="text-yellow-400" /> {item.author.displayName}
            </span>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={assetUrl(item.assets.pdf)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-zinc-900 dark:text-white transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
            >
              <GiScrollUnfurled size={16} />
              {t('walkthroughs.downloadPdf')}
            </a>
            <Link
              to={`/games/${item.slug.replace(/^detonado-/, '')}`}
              className="inline-flex items-center gap-2 rounded-lg border border-zinc-400 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-zinc-800 dark:text-zinc-200 transition-colors hover:bg-zinc-200 dark:hover:bg-zinc-800"
            >
              {t('walkthroughs.seeGame')}
            </Link>
          </div>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        {/* TOC */}
        {toc.length > 0 && (
          <aside className="order-2 lg:order-1">
            <nav
              aria-label={t('walkthroughs.guideSummary')}
              className="sticky top-24 rounded-xl border border-zinc-300 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/60 p-4"
            >
              <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-500">
                {t('walkthroughs.onThisPage')}
              </p>
              <ul className="space-y-1.5 text-sm">
                {toc.map((entry) => (
                  <li key={`${entry.level}-${entry.id}`}>
                    <a
                      href={`#${entry.id}`}
                      className={`block rounded px-2 py-1 transition-colors hover:bg-zinc-200 dark:hover:bg-zinc-800 hover:text-blue-400 ${
                        entry.level === 3 ? 'ml-3 text-zinc-500 dark:text-zinc-500' : 'text-zinc-700 dark:text-zinc-300'
                      }`}
                    >
                      {entry.text}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>
        )}

        {/* Corpo */}
        <section className="order-1 min-w-0 lg:order-2">
          <MarkdownBody source={item.markdown} storageKey={`gh-checklist-${item.slug}`} />
        </section>
      </div>
    </div>
  );
}
