import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { GiNewspaper, GiReturnArrow, GiWorld } from 'react-icons/gi';
import MarkdownBody from '../../components/MarkdownBody';
import { newsApi } from '../../services/news';
import { assetUrl } from '../../utils/markdown';
import type { NewsItem, NewsDetail as NewsDetailType } from '../../types';

export default function NewsDetail() {
  const { t } = useTranslation();
  const { slug = '' } = useParams<{ slug: string }>();
  const [news, setNews] = useState<NewsDetailType | null>(null);
  const [related, setRelated] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(null);
    window.scrollTo(0, 0);
    newsApi
      .bySlug(slug)
      .then((res) => {
        if (!alive) return;
        setNews(res.data.news);
        setRelated(res.data.related ?? []);
      })
      .catch(() => {
        if (!alive) return;
        setError('404');
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div
          className="h-10 w-10 animate-spin rounded-full border-4 border-zinc-400 dark:border-zinc-700 border-t-blue-500"
          role="status"
          aria-label={t('news.loading')}
        />
      </div>
    );
  }

  if (error || !news) {
    return (
      <section className="py-24 text-center">
        <h1 className="mb-2 text-2xl font-bold text-zinc-900 dark:text-white">{t('news.newsNotFound')}</h1>
        <p className="mb-6 text-zinc-600 dark:text-zinc-400">{t('common.notFound')}</p>
        <Link
          to="/news"
          className="inline-flex items-center gap-2 rounded-lg bg-zinc-200 dark:bg-zinc-800 px-4 py-2 text-sm text-zinc-900 dark:text-white transition-colors hover:bg-zinc-300 dark:hover:bg-zinc-700"
        >
          <GiReturnArrow size={16} />
          {t('news.backToNews')}
        </Link>
      </section>
    );
  }

  return (
    <div className="fade-in">
      <Link
        to="/news"
        className="mb-6 inline-flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400 transition-colors hover:text-zinc-900 dark:hover:text-white"
      >
        <GiReturnArrow size={16} />
        {t('news.backToNews')}
      </Link>

      <article className="mx-auto max-w-3xl">
        <span className="mb-3 inline-block rounded-full border border-blue-500/40 bg-blue-600/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-blue-500">
          {news.category}
        </span>
        <h1 className="mb-4 text-3xl font-bold text-zinc-900 dark:text-white md:text-4xl">{news.title}</h1>

        <div className="mb-6 flex flex-wrap items-center gap-4 text-sm text-zinc-600 dark:text-zinc-400">
          <span className="inline-flex items-center gap-1.5">
            <GiNewspaper size={16} className="text-blue-400" />
            {t('news.by')} {news.author?.displayName ?? news.author?.username}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <GiWorld size={16} className="text-cyan-400" />
            {news.views.toLocaleString()} {t('forum.views')}
          </span>
          <span>{t('news.published')} {new Date(news.publishedAt).toLocaleDateString('pt-BR')}</span>
        </div>

        {news.imageUrl && (
          <img
            src={assetUrl(news.imageUrl)}
            alt={news.title}
            className="mb-6 w-full rounded-2xl border border-zinc-300 dark:border-zinc-800"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
        )}

        <MarkdownBody source={news.body} />
      </article>

      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-4 text-xl font-bold text-zinc-900 dark:text-white">{t('news.related')}</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {related.map((r) => (
              <Link
                key={r.id}
                to={`/news/${r.slug}`}
                className="group rounded-xl border border-zinc-300 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/60 p-4 transition-all duration-200 hover:-translate-y-1 hover:border-blue-500/50"
              >
                <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-blue-500">{r.category}</p>
                <h3 className="text-sm font-bold text-zinc-900 dark:text-white group-hover:text-blue-500">{r.title}</h3>
                <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-400">
                  {new Date(r.publishedAt).toLocaleDateString('pt-BR')}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
