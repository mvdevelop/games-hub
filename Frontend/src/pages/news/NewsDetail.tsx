import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { GiNewspaper, GiWorld } from 'react-icons/gi';
import { FaArrowLeft, FaArrowRight } from 'react-icons/fa6';
import MarkdownBody from '../../components/MarkdownBody';
import { newsApi } from '../../services/news';
import { assetUrl } from '../../utils/markdown';
import type { NewsItem, NewsDetail as NewsDetailType } from '../../types';
import { Badge, Button, Card, EmptyState, Skeleton } from '../../components/ui';

function NewsDetailSkeleton() {
  return <div className="mx-auto max-w-3xl space-y-5" role="status" aria-label="Carregando notícia"><Skeleton className="h-5 w-28" /><Skeleton className="h-12 w-11/12" /><Skeleton className="h-5 w-2/3" /><Skeleton className="h-72 w-full sm:h-96" /><div className="space-y-3"><Skeleton className="h-5 w-full" /><Skeleton className="h-5 w-full" /><Skeleton className="h-5 w-4/5" /></div></div>;
}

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
    newsApi.bySlug(slug).then((res) => { if (!alive) return; setNews(res.data.news); setRelated(res.data.related ?? []); }).catch(() => { if (alive) setError('404'); }).finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [slug]);

  if (loading) return <NewsDetailSkeleton />;
  if (error || !news) return <section className="py-16"><EmptyState title={t('news.newsNotFound')} description={t('common.notFound')} action={<Link to="/news"><Button variant="secondary"><FaArrowLeft size={14} />{t('news.backToNews')}</Button></Link>} /></section>;

  return (
    <div className="fade-in space-y-10">
      <Link to="/news" className="inline-flex min-h-11 items-center gap-2 text-sm text-gh-text-muted transition-colors hover:text-gh-text"><FaArrowLeft size={14} />{t('news.backToNews')}</Link>
      <article className="mx-auto max-w-4xl">
        <header className="mb-8"><Badge>{news.category}</Badge><h1 className="mt-4 text-3xl font-black tracking-tight text-gh-text sm:text-5xl">{news.title}</h1><div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-gh-text-muted"><span className="inline-flex items-center gap-1.5"><GiNewspaper size={16} className="text-gh-primary" />{t('news.by')} {news.author?.displayName ?? news.author?.username}</span><span className="inline-flex items-center gap-1.5"><GiWorld size={16} className="text-cyan-400" />{news.views.toLocaleString()} {t('forum.views')}</span><span>{t('news.published')} {new Date(news.publishedAt).toLocaleDateString('pt-BR')}</span></div></header>
        {news.imageUrl && <img src={assetUrl(news.imageUrl)} alt={news.title} className="mb-10 max-h-[32rem] w-full rounded-gh-lg border border-gh-border object-cover shadow-gh-card" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />}
        <Card className="p-5 sm:p-8"><MarkdownBody source={news.body} /></Card>
      </article>
      {related.length > 0 && <section aria-labelledby="related-news"><div className="mb-4 flex items-center gap-3"><h2 id="related-news" className="text-xl font-bold text-gh-text">{t('news.related')}</h2><span className="h-px flex-1 bg-gh-border" /></div><div className="grid grid-cols-1 gap-4 sm:grid-cols-3">{related.map((r) => <Link key={r.id} to={`/news/${r.slug}`} className="group rounded-gh-lg border border-gh-border bg-gh-surface p-5 transition-all hover:-translate-y-1 hover:border-gh-primary/60 hover:shadow-gh-card"><p className="mb-2 text-xs font-bold uppercase tracking-wide text-gh-primary">{r.category}</p><h3 className="text-sm font-bold text-gh-text group-hover:text-gh-primary">{r.title}</h3><p className="mt-3 flex items-center justify-between text-xs text-gh-text-muted"><span>{new Date(r.publishedAt).toLocaleDateString('pt-BR')}</span><FaArrowRight size={12} /></p></Link>)}</div></section>}
    </div>
  );
}
