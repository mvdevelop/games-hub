import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import { useTranslation } from 'react-i18next';
import { GiFire, GiWorld, GiTrophy } from 'react-icons/gi';
import { walkthroughsApi } from '../../services/walkthroughs';
import { assetUrl, parseToc } from '../../utils/markdown';
import MarkdownBody from '../../components/MarkdownBody';
import type { WalkthroughDetail } from '../../types';
import { Badge, Button, Card, EmptyState, Skeleton } from '../../components/ui';
import { FaArrowLeft, FaDownload, FaBookOpen } from 'react-icons/fa6';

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
  const [tocOpen, setTocOpen] = useState(false);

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

  if (loading) return <DetailSkeleton />;

  if (error || !item) {
    return (
      <section className="py-16">
        <EmptyState
          title={t('walkthroughs.notFoundTitle')}
          description={error ?? t('walkthroughs.notFoundMsg')}
          action={<Link to="/detonados"><Button variant="secondary"><FaArrowLeft size={14} />{t('walkthroughs.allWalkthroughs')}</Button></Link>}
        />
      </section>
    );
  }

  return (
    <div className="fade-in space-y-6">
      <Link to="/detonados" className="inline-flex min-h-11 items-center gap-2 text-sm text-gh-text-muted transition-colors hover:text-gh-text"><FaArrowLeft size={14} />{t('walkthroughs.allWalkthroughs')}</Link>
      <Card className="relative overflow-hidden p-0">
        <div className="relative h-64 w-full bg-gh-surface-raised sm:h-80">
          <img src={assetUrl(item.assets.cover)} alt={`${t('walkthroughs.coverOf')} ${item.game}`} className="h-full w-full object-cover opacity-75" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-transparent" />
        </div>
        <div className="relative -mt-16 px-5 pb-6 sm:px-8">
          <div className="mb-3 flex flex-wrap gap-2">{item.tags.map((tag) => <Badge key={tag}>{tag}</Badge>)}</div>
          <h1 className="max-w-4xl text-3xl font-black tracking-tight text-white sm:text-4xl">{item.title}</h1>
          <p className="mt-3 max-w-3xl text-slate-300">{item.description}</p>
          <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-300"><span className="inline-flex items-center gap-1.5"><GiFire size={16} className="text-blue-400" />{item.game}</span><span className="inline-flex items-center gap-1.5"><GiWorld size={16} className="text-cyan-400" />{item.views.toLocaleString()} {t('walkthroughs.visits')}</span><span className="inline-flex items-center gap-1.5"><GiTrophy size={16} className="text-yellow-400" />{item.author.displayName}</span></div>
          <div className="mt-6 flex flex-wrap gap-3"><a href={assetUrl(item.assets.pdf)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-gh-md bg-gh-primary px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-gh-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"><FaDownload size={14} />{t('walkthroughs.downloadPdf')}</a><Link to={`/games/${item.slug.replace(/^detonado-/, '')}`} className="inline-flex min-h-11 items-center gap-2 rounded-gh-md border border-slate-600 bg-slate-900/70 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:border-cyan-400"><FaBookOpen size={14} />{t('walkthroughs.seeGame')}</Link></div>
        </div>
      </Card>
      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        {toc.length > 0 && <aside className="order-2 lg:order-1"><button type="button" onClick={() => setTocOpen((open) => !open)} className="mb-3 inline-flex min-h-11 w-full items-center justify-between rounded-gh-md border border-gh-border bg-gh-surface px-4 text-left text-sm font-semibold text-gh-text lg:hidden" aria-expanded={tocOpen}><span className="inline-flex items-center gap-2"><FaBookOpen size={14} />{t('walkthroughs.guideSummary')}</span><span aria-hidden="true">{tocOpen ? '−' : '+'}</span></button><nav aria-label={t('walkthroughs.guideSummary')} className={`${tocOpen ? 'block' : 'hidden'} rounded-gh-lg border border-gh-border bg-gh-surface p-4 lg:sticky lg:top-24 lg:block`}><p className="mb-3 text-xs font-bold uppercase tracking-widest text-gh-text-muted">{t('walkthroughs.onThisPage')}</p><ul className="space-y-1.5 text-sm">{toc.map((entry) => <li key={`${entry.level}-${entry.id}`}><a href={`#${entry.id}`} onClick={() => setTocOpen(false)} className={`block min-h-11 rounded-gh-md px-2 py-2 transition-colors hover:bg-gh-surface-raised hover:text-gh-primary ${entry.level === 3 ? 'ml-3 text-gh-text-muted' : 'text-gh-text'}`}>{entry.text}</a></li>)}</ul></nav></aside>}
        <section className="order-1 min-w-0 lg:order-2"><MarkdownBody source={item.markdown} storageKey={`gh-checklist-${item.slug}`} /></section>
      </div>
    </div>
  );
}
