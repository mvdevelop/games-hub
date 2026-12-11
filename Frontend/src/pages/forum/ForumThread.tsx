import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { GiReturnArrow, GiFire } from 'react-icons/gi';
import { FaLock, FaThumbtack, FaThumbsUp } from 'react-icons/fa6';
import MarkdownBody from '../../components/MarkdownBody';
import { forumApi } from '../../services/forum';
import { useAuth } from '../../contexts/AuthContext';
import type { ReplyItem, ThreadItem } from '../../types';

export default function ForumThread() {
  const { t } = useTranslation();
  const { slug = '' } = useParams<{ slug: string }>();
  const { user } = useAuth();
  const [thread, setThread] = useState<ThreadItem | null>(null);
  const [replies, setReplies] = useState<ReplyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [reply, setReply] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(null);
    window.scrollTo(0, 0);
    forumApi
      .thread(slug)
      .then((res) => {
        if (!alive) return;
        setThread(res.data.thread);
        setReplies(res.data.replies ?? []);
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
          aria-label={t('forum.loading')}
        />
      </div>
    );
  }

  if (error || !thread) {
    return (
      <section className="py-24 text-center">
        <h1 className="mb-2 text-2xl font-bold text-zinc-900 dark:text-white">{t('forum.threadNotfound')}</h1>
        <p className="mb-6 text-zinc-600 dark:text-zinc-400">{t('common.notFound')}</p>
        <Link
          to="/forum"
          className="inline-flex items-center gap-2 rounded-lg bg-zinc-200 dark:bg-zinc-800 px-4 py-2 text-sm text-zinc-900 dark:text-white transition-colors hover:bg-zinc-300 dark:hover:bg-zinc-700"
        >
          <GiReturnArrow size={16} />
          {t('forum.backToForum')}
        </Link>
      </section>
    );
  }

  const submitReply = async (): Promise<void> => {
    if (thread.locked) {
      toast.info(t('forum.lockedNote'));
      return;
    }
    if (reply.trim().length < 2) {
      toast.warning(t('forum.threadBody'));
      return;
    }
    setSubmitting(true);
    try {
      const res = await forumApi.addReply({ thread: thread.id, body: reply.trim() });
      setReplies((prev) => [...prev, res.data.reply]);
      setThread({ ...thread, repliesCount: thread.repliesCount + 1 });
      setReply('');
      toast.success(t('forum.replySuccess'));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('forum.replyAuth'));
    } finally {
      setSubmitting(false);
    }
  };

  const upvote = async (): Promise<void> => {
    try {
      const res = await forumApi.upvoteThread(thread.id);
      setThread({ ...thread, upvotesCount: res.data.upvotes });
      toast.success(t('forum.upvoted'));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('forum.newThreadAuth'));
    }
  };

  return (
    <div className="fade-in mx-auto max-w-3xl">
      <Link
        to="/forum"
        className="mb-6 inline-flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400 transition-colors hover:text-zinc-900 dark:hover:text-white"
      >
        <GiReturnArrow size={16} />
        {t('forum.backToForum')}
      </Link>

      {/* Tópico */}
      <article className="mb-10 rounded-2xl border border-zinc-300 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/60 p-6">
        <div className="mb-3 flex flex-wrap items-center gap-2">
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
        <h1 className="mb-3 text-2xl font-bold text-zinc-900 dark:text-white">{thread.title}</h1>
        <p className="mb-4 text-sm text-zinc-600 dark:text-zinc-400">
          {thread.author?.displayName ?? thread.author?.username} ·{' '}
          {thread.createdAt ? new Date(thread.createdAt).toLocaleDateString('pt-BR') : ''}
        </p>
        <MarkdownBody source={thread.body} />
        <div className="mt-5 flex items-center gap-3 border-t border-zinc-300 dark:border-zinc-800 pt-4">
          <button
            type="button"
            onClick={() => void upvote()}
            disabled={!user}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-400 dark:border-zinc-700 px-3 py-1.5 text-sm text-zinc-700 dark:text-zinc-300 transition-colors hover:border-blue-500/60 disabled:opacity-40"
          >
            <FaThumbsUp size={13} /> {thread.upvotesCount} {t('forum.upvotes')}
          </button>
          <span className="text-sm text-zinc-500">
            {thread.repliesCount} {t('forum.replies')} · {thread.views} {t('forum.views')}
          </span>
        </div>
      </article>

      {/* Respostas */}
      <section>
        <h2 className="mb-4 text-lg font-bold text-zinc-900 dark:text-white">
          {t('forum.repliesTitle')} ({replies.length})
        </h2>
        {replies.length === 0 ? (
          <p className="mb-6 text-sm text-zinc-500">{t('forum.emptyReplies')}</p>
        ) : (
          <div className="mb-8 space-y-4">
            {replies.map((r) => (
              <div key={r.id} className="rounded-xl border border-zinc-300 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/60 p-4">
                <p className="mb-1 text-xs font-semibold text-blue-500">
                  {r.author?.displayName ?? r.author?.username} ·{' '}
                  {new Date(r.createdAt).toLocaleDateString('pt-BR')}
                </p>
                <p className="whitespace-pre-line text-sm text-zinc-700 dark:text-zinc-300">{r.body}</p>
              </div>
            ))}
          </div>
        )}

        {/* Nova resposta */}
        {thread.locked ? (
          <p className="rounded-xl border border-zinc-400 dark:border-zinc-700 p-4 text-sm text-zinc-500">
            {t('forum.lockedNote')}
          </p>
        ) : user ? (
          <div className="rounded-2xl border border-zinc-300 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/60 p-5">
            <textarea
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              placeholder={t('forum.replyPlaceholder')}
              aria-label={t('forum.replyPlaceholder')}
              rows={3}
              className="w-full rounded-lg border border-zinc-400 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="button"
              onClick={() => void submitReply()}
              disabled={submitting}
              className="mt-3 inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              <GiFire size={14} />
              {submitting ? '...' : t('forum.replyBtn')}
            </button>
          </div>
        ) : (
          <p className="rounded-xl border border-blue-500/40 bg-blue-600/10 p-4 text-sm text-blue-600">
            {t('forum.replyAuth')}
          </p>
        )}
      </section>
    </div>
  );
}
