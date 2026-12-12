import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { GiFire, GiCompass, GiScrollUnfurled } from 'react-icons/gi';
import { walkthroughsApi } from '../../services/walkthroughs';
import { assetUrl } from '../../utils/markdown';
import type { Walkthrough } from '../../types';
import { Badge, Card, EmptyState, Skeleton } from '../../components/ui';

function WalkthroughCard({ item }: { item: Walkthrough }) {
  const { t } = useTranslation();
  return (
    <Card className="group relative overflow-hidden p-0 transition-all duration-200 hover:-translate-y-1 hover:border-gh-primary/60 hover:shadow-xl">
      <div className="relative aspect-[16/9] overflow-hidden">
        <img src={assetUrl(item.assets.cover)} alt={`${t('walkthroughs.coverOf')} ${item.game}`} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
        <div className="absolute left-4 top-4 flex gap-2">
          {item.tags.slice(0, 3).map((tag) => <Badge key={tag} className="bg-slate-950/70 text-cyan-300">{tag}</Badge>)}
        </div>
      </div>
      <div className="p-5">
        <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-cyan-400">{item.game}</p>
        <h2 className="mb-2 text-lg font-bold text-gh-text transition-colors group-hover:text-gh-primary">{item.title}</h2>
        <p className="mb-4 line-clamp-2 text-sm text-gh-text-muted">{item.description}</p>
        <div className="flex items-center justify-between gap-3">
          <Link to={`/detonados/${item.slug}`} className="inline-flex min-h-11 items-center gap-2 rounded-gh-md bg-gh-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-gh-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"><GiFire size={16} />{t('walkthroughs.openGuide')}</Link>
          <a href={assetUrl(item.assets.pdf)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 text-sm text-gh-text-muted transition-colors hover:text-cyan-400" aria-label={t('walkthroughs.downloadPdfAria', { title: item.title })}><GiScrollUnfurled size={16} />PDF</a>
        </div>
      </div>
    </Card>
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
    void walkthroughsApi.listWithFallback().then(({ items: nextItems, source: nextSource }) => {
      if (!alive) return;
      setItems(nextItems);
      setSource(nextSource);
      setLoading(false);
    });
    return () => { alive = false; };
  }, []);

  const filtered = useMemo(() => {
    const safeItems = Array.isArray(items) ? items : [];
    const q = query.trim().toLowerCase();
    if (!q) return safeItems;
    return safeItems.filter((w) => w.title.toLowerCase().includes(q) || w.game.toLowerCase().includes(q) || w.tags.some((tag) => tag.toLowerCase().includes(q)));
  }, [items, query]);

  return (
    <div className="fade-in space-y-8">
      <header className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-gh-primary">Games-Hub / Guides</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight text-gh-text sm:text-4xl">{t('walkthroughs.title')}</h1>
        <p className="mt-3 text-gh-text-muted">{t('walkthroughs.subtitle')}{source === 'static' && <span className="ml-2 text-xs text-gh-primary">{t('walkthroughs.demo')}</span>}</p>
      </header>
      <div className="relative max-w-xl">
        <label htmlFor="walkthrough-search" className="sr-only">{t('walkthroughs.searchPlaceholder')}</label>
        <input id="walkthrough-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('walkthroughs.searchPlaceholder')} aria-label={t('walkthroughs.searchPlaceholder')} className="min-h-11 w-full rounded-gh-md border border-gh-border bg-gh-surface py-2.5 pl-11 pr-4 text-sm text-gh-text placeholder:text-gh-text-muted focus:border-gh-primary focus:outline-none focus:ring-2 focus:ring-gh-primary/30" />
        <GiCompass className="absolute left-3.5 top-3 text-gh-text-muted" size={18} aria-hidden="true" />
      </div>
      {loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-label={t('walkthroughs.loading')}>
          {[1, 2, 3].map((id) => <Card key={id} className="overflow-hidden p-0"><Skeleton className="aspect-[16/9] rounded-none" /><div className="space-y-3 p-5"><Skeleton className="h-3 w-1/3" /><Skeleton className="h-6 w-4/5" /><Skeleton className="h-10 w-full" /></div></Card>)}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState title={query ? t('walkthroughs.emptyFor', { query }) : t('walkthroughs.empty')} description={t('walkthroughs.subtitle')} />
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">{filtered.map((item) => <WalkthroughCard key={item.id} item={item} />)}</div>
      )}
    </div>
  );
}
