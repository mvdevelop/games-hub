import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { GiFire } from 'react-icons/gi';
import { FaUsers, FaPlus, FaThumbtack, FaLock } from 'react-icons/fa6';
import { forumApi } from '../../services/forum';
import { useAuth } from '../../contexts/AuthContext';
import type { ForumCategory, ThreadItem } from '../../types';

function ThreadCard({ thread }: { thread: ThreadItem }) {
  const { t } = useTranslation();
  return (
    <Link
      to={`/forum/thread/${thread.slug}`}
      className="group flex items-start justify-between gap-4 rounded-xl border border-zinc-300 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/60 p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/50"
    >
      <div className="min-w-0">
        <div className="mb-1 flex flex-wrap items-center gap-2">
          {thread.pinned && (
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-600/15 px-2 py-0.5 text-xs font-semibold text-blue-500">
              <FaThumbtack size={11} /> {t('forum.pinned')}
            </span>
          )}
          {thread.locked && (
            <span className="inline-flex items-center gap-1 rounded-full bg-zinc-400/20 dark:bg-zinc-700 px-2 py-0.5 text-xs font-semibold text-zinc-500">
              <FaLock size={11} /> {t('forum.locked')}
            </span>
          )}
          {thread.category && (
            <span className="rounded-full bg-zinc-200 dark:bg-zinc-800 px-2 py-0.5 text-xs text-zinc-600 dark:text-zinc-400">
              {thread.category.name ?? thread.category}
            </span>
          )}
        </div>
        <h3 className="truncate font-semibold text-zinc-900 dark:text-white transition-colors group-hover:text-blue-500">
          {thread.title}
        </h3>
        <p className="mt-1 line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400">{thread.body}</p>
        <p className="mt-2 text-xs text-zinc-500">
          {thread.author?.displayName ?? thread.author?.username} ·{' '}
          {thread.lastReplyAt
            ? new Date(thread.lastReplyAt).toLocaleDateString('pt-BR')
            : thread.createdAt
              ? new Date(thread.createdAt).toLocaleDateString('pt-BR')
              : ''}
        </p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1 text-right text-xs text-zinc-500">
        <span>{thread.upvotesCount} {t('forum.upvotes')}</span>
        <span>{thread.repliesCount} {t('forum.replies')}</span>
        <span>{thread.views} {t('forum.views')}</span>
      </div>
    </Link>
  );
}

export default function ForumHome() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { slug } = useParams<{ slug?: string }>();
  const [categories, setCategories] = useState<ForumCategory[]>([]);
  const [active, setActive] = useState<ForumCategory | null>(null);
  const [threads, setThreads] = useState<ThreadItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiOnline, setApiOnline] = useState(false);

  // form novo tópico
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let alive = true;
    forumApi
      .categories()
      .then((res) => {
        if (!alive) return;
        setCategories(res.data.categories);
        setApiOnline(true);
      })
      .catch(() => {
        /* offline */
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    if (slug) {
      forumApi
        .category(slug)
        .then((res) => {
          if (!alive) return;
          setActive(res.data.category);
          setThreads(res.data.threads);
        })
        .catch(() => setThreads([]));
    } else {
      // sem categoria: junta os tópicos de todas as categorias
      forumApi
        .categories()
        .then(async (res) => {
          const all = await Promise.all(
            res.data.categories.map((c) => forumApi.category(c.slug)),
          );
          if (!alive) return;
          setThreads(all.flatMap((r) => r.data.threads));
        })
        .catch(() => setThreads([]));
    }
    setLoading(false);
    return () => {
      alive = false;
    };
  }, [slug]);

  const post = async (): Promise<void> => {
    const category = active ?? categories[0];
    if (!category) return;
    if (title.trim().length < 3 || body.trim().length < 3) {
      toast.warning(t('forum.threadTitle'));
      return;
    }
    setSubmitting(true);
    try {
      const res = await forumApi.createThread({
        title: title.trim(),
        body: body.trim(),
        category: category.id,
      });
      setTitle('');
      setBody('');
      toast.success(t('forum.postSuccess'));
      navigate(`/forum/thread/${res.data.thread.slug}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('forum.newThreadAuth'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fade-in">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">
          <span className="bg-gradient-to-r from-blue-500 to-cyan-400 bg-clip-text text-transparent">
            {t('forum.title')}
          </span>
        </h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          {t('forum.subtitle')}
          {!apiOnline && <span className="ml-1 text-xs text-zinc-500">{t('forum.demo')}</span>}
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        {/* Categorias + tópicos */}
        <div>
          {categories.length > 0 && (
            <div className="mb-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setActive(null);
                  navigate('/forum');
                }}
                className={`rounded-full px-3 py-1.5 text-xs transition-colors ${
                  !slug
                    ? 'bg-blue-600 text-white'
                    : 'border border-zinc-400 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400'
                }`}
              >
                {t('games.allGames')}
              </button>
              {categories.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => navigate(`/forum/${c.slug}`)}
                  className={`rounded-full px-3 py-1.5 text-xs transition-colors ${
                    slug === c.slug
                      ? 'bg-blue-600 text-white'
                      : 'border border-zinc-400 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          )}

          {active && (
            <p className="mb-4 text-sm text-zinc-600 dark:text-zinc-400">{active.description}</p>
          )}

          {loading ? (
            <div className="flex items-center justify-center py-24">
              <div
                className="h-10 w-10 animate-spin rounded-full border-4 border-zinc-400 dark:border-zinc-700 border-t-blue-500"
                role="status"
                aria-label={t('forum.loading')}
              />
            </div>
          ) : threads.length === 0 ? (
            <p className="py-16 text-center text-zinc-600 dark:text-zinc-400">
              {active ? t('forum.emptyThreads') : t('forum.threadEmpty')}
            </p>
          ) : (
            <div className="space-y-3">
              {threads.map((th) => (
                <ThreadCard key={th.id} thread={th} />
              ))}
            </div>
          )}
        </div>

        {/* Novo tópico */}
        <aside>
          <div className="rounded-2xl border border-zinc-300 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/60 p-5">
            <div className="mb-3 flex items-center gap-2">
              <FaPlus size={18} className="text-blue-400" />
              <h2 className="font-bold text-zinc-900 dark:text-white">{t('forum.newThread')}</h2>
            </div>
            <p className="mb-4 text-sm text-zinc-600 dark:text-zinc-400">{t('forum.newThreadDesc')}</p>

            {user ? (
              <div className="space-y-3">
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={t('forum.threadTitle')}
                  aria-label={t('forum.threadTitle')}
                  maxLength={160}
                  className="w-full rounded-lg border border-zinc-400 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <textarea
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder={t('forum.threadBody')}
                  aria-label={t('forum.threadBody')}
                  rows={3}
                  className="w-full rounded-lg border border-zinc-400 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {active ? (
                  <p className="text-xs text-zinc-500">
                    {t('forum.pickCategory')}: <strong>{active.name}</strong>
                  </p>
                ) : (
                  <p className="text-xs text-zinc-500">{t('forum.pickCategory')}: {categories[0]?.name ?? '—'}</p>
                )}
                <button
                  type="button"
                  onClick={() => void post()}
                  disabled={submitting}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                >
                  <GiFire size={14} />
                  {submitting ? '...' : t('forum.post')}
                </button>
              </div>
            ) : (
              <p className="rounded-xl border border-blue-500/40 bg-blue-600/10 p-4 text-sm text-blue-600">
                {t('forum.newThreadAuth')}
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
