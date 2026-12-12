import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { GiNewspaper, GiCompass } from 'react-icons/gi';
import { FaStar, FaArrowRight } from 'react-icons/fa6';
import { newsApi } from '../../services/news';
import { assetUrl } from '../../utils/markdown';
import type { NewsItem, Paginated } from '../../types';
import { Badge, Card, EmptyState, Skeleton } from '../../components/ui';

function NewsCard({ item, featured }: { item: NewsItem; featured?: boolean }) {
  const { t } = useTranslation();
  return (
    <Card className={`group overflow-hidden p-0 transition-all duration-200 hover:-translate-y-1 hover:border-gh-primary/60 hover:shadow-xl ${featured ? 'border-gh-primary/50' : ''}`}>
      <div className="relative aspect-[16/9] overflow-hidden bg-gh-surface-raised">
        {item.imageUrl ? <img src={assetUrl(item.imageUrl)} alt={item.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} /> : <div className="flex h-full w-full items-center justify-center"><GiNewspaper size={48} className="text-gh-primary/40" /></div>}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/25 to-transparent" />
        <div className="absolute left-4 top-4 flex flex-wrap gap-2">{item.featured && <Badge className="bg-gh-primary text-white"><FaStar size={11} /> <span className="ml-1">{t('news.featured')}</span></Badge>}<Badge className="bg-slate-950/70 text-cyan-300">{item.category}</Badge></div>
      </div>
      <div className="p-5">
        <h2 className="mb-2 text-lg font-bold text-gh-text transition-colors group-hover:text-gh-primary">{item.title}</h2>
        <p className="mb-4 line-clamp-2 text-sm leading-6 text-gh-text-muted">{item.excerpt}</p>
        <div className="flex items-center justify-between gap-3"><span className="text-xs text-gh-text-muted">{t('news.by')} {item.author?.displayName ?? item.author?.username} · {new Date(item.publishedAt).toLocaleDateString('pt-BR')}</span><Link to={`/news/${item.slug}`} className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-gh-md bg-gh-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-gh-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300">{t('news.readMore')}<FaArrowRight size={12} /></Link></div>
      </div>
    </Card>
  );
}

function NewsSkeletons() {
  return <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3" role="status"><span className="sr-only">Carregando notícias</span>{[1, 2, 3].map((id) => <Card key={id} className="overflow-hidden p-0"><Skeleton className="aspect-[16/9] rounded-none" /><div className="space-y-3 p-5"><Skeleton className="h-6 w-4/5" /><Skeleton className="h-10 w-full" /><Skeleton className="h-4 w-1/2" /></div></Card>)}</div>;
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
    newsApi.list({ category }).then((res) => { if (!alive) return; setData(res.data); setApiOnline(true); }).catch(() => { if (!alive) return; setData(null); setApiOnline(false); }).finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [category]);

  const featured = useMemo(() => data?.items.filter((n) => n.featured) ?? [], [data]);
  const rest = useMemo(() => data?.items.filter((n) => !n.featured) ?? [], [data]);

  return (
    <div className="fade-in space-y-8">
      <header className="max-w-3xl"><p className="text-xs font-bold uppercase tracking-[0.18em] text-gh-primary">Games-Hub / Editorial</p><h1 className="mt-2 text-3xl font-black tracking-tight text-gh-text sm:text-4xl">{t('news.title')}</h1><p className="mt-3 text-gh-text-muted">{t('news.subtitle')}{!apiOnline && <span className="ml-2 text-xs text-gh-primary">{t('news.demo')}</span>}</p></header>
      {loading ? <NewsSkeletons /> : !data ? <EmptyState title={t('news.empty')} description={t('news.subtitle')} action={<Link to="/" className="text-sm font-semibold text-gh-primary hover:text-cyan-400">Voltar para o início</Link>} /> : <div className="space-y-10">{featured.length > 0 && <section aria-labelledby="featured-news"><div className="mb-4 flex items-center gap-3"><h2 id="featured-news" className="text-xl font-bold text-gh-text">{t('news.featured')}</h2><span className="h-px flex-1 bg-gh-border" /></div><div className="grid grid-cols-1 gap-6 sm:grid-cols-2">{featured.map((n) => <NewsCard key={n.id} item={n} featured />)}</div></section>}{rest.length > 0 && <section aria-labelledby="all-news"><div className="mb-4 flex items-center gap-3"><h2 id="all-news" className="text-xl font-bold text-gh-text">{t('news.allNews')}</h2><span className="h-px flex-1 bg-gh-border" /></div><div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">{rest.map((n) => <NewsCard key={n.id} item={n} />)}</div></section>}{data.items.length === 0 && <EmptyState title={t('news.empty')} />}</div>}
      {apiOnline && <div className="flex flex-wrap items-center gap-2" aria-label="Filtrar notícias"><GiCompass size={16} className="text-gh-primary" /><button type="button" onClick={() => setParams({})} className={`min-h-11 rounded-full px-4 text-xs font-semibold transition-colors ${!category ? 'bg-gh-primary text-white' : 'border border-gh-border text-gh-text-muted hover:bg-gh-surface-raised'}`}>{t('games.allGames')}</button><button type="button" onClick={() => setParams({ category: 'esports' })} className={`min-h-11 rounded-full px-4 text-xs font-semibold transition-colors ${category === 'esports' ? 'bg-gh-primary text-white' : 'border border-gh-border text-gh-text-muted hover:bg-gh-surface-raised'}`}>esports</button></div>}
    </div>
  );
}
