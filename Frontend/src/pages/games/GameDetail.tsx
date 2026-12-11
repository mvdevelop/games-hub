import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { GiFire, GiReturnArrow, GiGamepad } from 'react-icons/gi';
import { FaStar } from 'react-icons/fa6';
import MarkdownBody from '../../components/MarkdownBody';
import { gamesApi } from '../../services/games';
import { useAuth } from '../../contexts/AuthContext';
import { assetUrl } from '../../utils/markdown';
import type { GameItem, ReviewItem } from '../../types';

function Stars({ value }: { value: number }) {
  // escala 1–10 → 5 estrelas (meio-estrelas aproximados)
  const filled = Math.round(value / 2);
  return (
    <span className="inline-flex items-center gap-0.5 text-yellow-400" aria-label={`${value}/10`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <FaStar key={i} size={14} className={i <= filled ? '' : 'opacity-30'} />
      ))}
    </span>
  );
}

export default function GameDetail() {
  const { t } = useTranslation();
  const { slug = '' } = useParams<{ slug: string }>();
  const { user } = useAuth();
  const [game, setGame] = useState<GameItem | null>(null);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // form de review
  const [rating, setRating] = useState(8);
  const [text, setText] = useState('');
  const [pros, setPros] = useState('');
  const [cons, setCons] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(null);
    window.scrollTo(0, 0);
    gamesApi
      .bySlug(slug)
      .then((res) => {
        if (!alive) return;
        setGame(res.data.game);
        setReviews(res.data.reviews ?? []);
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
          aria-label={t('games.loading')}
        />
      </div>
    );
  }

  if (error || !game) {
    return (
      <section className="py-24 text-center">
        <h1 className="mb-2 text-2xl font-bold text-zinc-900 dark:text-white">{t('games.notFoundTitle')}</h1>
        <p className="mb-6 text-zinc-600 dark:text-zinc-400">{t('games.notFoundMsg')}</p>
        <Link
          to="/games"
          className="inline-flex items-center gap-2 rounded-lg bg-zinc-200 dark:bg-zinc-800 px-4 py-2 text-sm text-zinc-900 dark:text-white transition-colors hover:bg-zinc-300 dark:hover:bg-zinc-700"
        >
          <GiReturnArrow size={16} />
          {t('games.backToGames')}
        </Link>
      </section>
    );
  }

  const submitReview = async (): Promise<void> => {
    if (!game) return;
    if (text.trim().length < 5) {
      toast.warning(t('games.reviewBody'));
      return;
    }
    setSubmitting(true);
    try {
      const res = await gamesApi.createReview({
        game: game.id,
        rating,
        text: text.trim(),
        pros: pros.split(',').map((s) => s.trim()).filter(Boolean),
        cons: cons.split(',').map((s) => s.trim()).filter(Boolean),
      });
      setReviews((prev) => [res.data.review, ...prev]);
      setText('');
      setPros('');
      setCons('');
      toast.success(t('games.reviewSuccess'));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('games.reviewAuth'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fade-in">
      <Link
        to="/games"
        className="mb-6 inline-flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400 transition-colors hover:text-zinc-900 dark:hover:text-white"
      >
        <GiReturnArrow size={16} />
        {t('games.backToGames')}
      </Link>

      {/* Hero */}
      <div className="mb-10 overflow-hidden rounded-2xl border border-zinc-300 dark:border-zinc-800">
        <div className="relative h-64 w-full bg-zinc-200 dark:bg-zinc-900 md:h-80">
          {game.coverUrl ? (
            <img
              src={assetUrl(game.coverUrl)}
              alt={`Capa de ${game.title}`}
              className="h-full w-full object-cover opacity-80"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <GiGamepad size={72} className="text-blue-400/40" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-white/85 via-white/40 to-transparent dark:from-zinc-950 dark:via-zinc-950/60 dark:to-zinc-950/20" />
          <div className="absolute bottom-0 left-0 p-6">
            <h1 className="text-3xl font-bold text-zinc-900 dark:text-white md:text-4xl">{game.title}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
              {game.averageScore > 0 && (
                <span className="inline-flex items-center gap-1.5 font-semibold text-zinc-900 dark:text-white">
                  <Stars value={game.averageScore} /> {game.averageScore}/10
                </span>
              )}
              <span className="text-zinc-700 dark:text-zinc-300">
                {game.reviewsCount} {t('games.reviews')}
              </span>
              <span className="text-zinc-700 dark:text-zinc-300">
                {t('games.releaseDate')} {new Date(game.releaseDate).getFullYear()}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        {/* Corpo */}
        <section className="min-w-0">
          <p className="mb-6 text-zinc-700 dark:text-zinc-300">{game.description}</p>

          {game.story && (
            <div className="mb-8">
              <h2 className="mb-3 text-xl font-bold text-zinc-900 dark:text-white">{t('games.story')}</h2>
              <MarkdownBody source={game.story} />
            </div>
          )}

          {/* Reviews */}
          <section>
            <h2 className="mb-4 text-xl font-bold text-zinc-900 dark:text-white">
              {t('games.writeReview')} ({reviews.length})
            </h2>

            {user ? (
              <form
                className="mb-8 space-y-3 rounded-2xl border border-zinc-300 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/60 p-5"
                onSubmit={(e) => {
                  e.preventDefault();
                  void submitReview();
                }}
              >
                <div>
                  <label htmlFor="rev-rating" className="mb-1 block text-sm text-zinc-700 dark:text-zinc-300">
                    {t('games.rating')}
                  </label>
                  <input
                    id="rev-rating"
                    type="number"
                    min={1}
                    max={10}
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                    className="w-24 rounded-lg border border-zinc-400 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-1.5 text-sm text-zinc-900 dark:text-white"
                  />
                </div>
                <div>
                  <label htmlFor="rev-text" className="mb-1 block text-sm text-zinc-700 dark:text-zinc-300">
                    {t('games.reviewBody')}
                  </label>
                  <textarea
                    id="rev-text"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    rows={3}
                    minLength={5}
                    required
                    className="w-full rounded-lg border border-zinc-400 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="rev-pros" className="mb-1 block text-sm text-zinc-700 dark:text-zinc-300">
                      {t('games.pros')}
                    </label>
                    <input
                      id="rev-pros"
                      value={pros}
                      onChange={(e) => setPros(e.target.value)}
                      placeholder="gráfico, trilha sonora"
                      className="w-full rounded-lg border border-zinc-400 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-1.5 text-sm text-zinc-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label htmlFor="rev-cons" className="mb-1 block text-sm text-zinc-700 dark:text-zinc-300">
                      {t('games.cons')}
                    </label>
                    <input
                      id="rev-cons"
                      value={cons}
                      onChange={(e) => setCons(e.target.value)}
                      placeholder="preço, performance"
                      className="w-full rounded-lg border border-zinc-400 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-1.5 text-sm text-zinc-900 dark:text-white"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                >
                  {submitting ? '...' : t('games.submitReview')}
                </button>
              </form>
            ) : (
              <p className="mb-8 rounded-xl border border-blue-500/40 bg-blue-600/10 p-4 text-sm text-blue-600">
                {t('games.reviewAuth')}
              </p>
            )}

            {reviews.length === 0 ? (
              <p className="text-sm text-zinc-500">{t('games.noReviews')}</p>
            ) : (
              <div className="space-y-4">
                {reviews.map((r) => (
                  <div key={r.id} className="rounded-xl border border-zinc-300 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/60 p-5">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-sm font-semibold text-zinc-900 dark:text-white">
                        {r.author?.displayName ?? r.author?.username}
                      </span>
                      <span className="flex items-center gap-1 text-sm font-bold text-blue-500">
                        <FaStar size={14} /> {r.rating}/10
                      </span>
                    </div>
                    <p className="text-sm text-zinc-700 dark:text-zinc-300">{r.text}</p>
                    {(r.pros.length > 0 || r.cons.length > 0) && (
                      <div className="mt-3 flex flex-wrap gap-2 text-xs">
                        {r.pros.map((p) => (
                          <span key={p} className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-emerald-600 dark:text-emerald-400">
                            + {p}
                          </span>
                        ))}
                        {r.cons.map((c) => (
                          <span key={c} className="rounded-full bg-red-500/15 px-2 py-0.5 text-red-600 dark:text-red-400">
                            − {c}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </section>

        {/* Metadados */}
        <aside>
          <div className="rounded-2xl border border-zinc-300 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/60 p-5">
            <dl className="space-y-4 text-sm">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-zinc-500">{t('games.developer')}</dt>
                <dd className="text-zinc-900 dark:text-zinc-200">{game.developer || '—'}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-zinc-500">{t('games.publisher')}</dt>
                <dd className="text-zinc-900 dark:text-zinc-200">{game.publisher || '—'}</dd>
              </div>
              <div>
                <dt className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-zinc-500">{t('games.platforms')}</dt>
                <dd className="flex flex-wrap gap-1.5">
                  {game.platforms.map((p) => (
                    <span key={p} className="rounded-full bg-zinc-200 dark:bg-zinc-800 px-2.5 py-0.5 text-xs text-zinc-700 dark:text-zinc-300">
                      {p}
                    </span>
                  ))}
                </dd>
              </div>
              <div>
                <dt className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-zinc-500">{t('games.genres')}</dt>
                <dd className="flex flex-wrap gap-1.5">
                  {game.genres.map((g) => (
                    <span key={g} className="rounded-full bg-blue-600/15 px-2.5 py-0.5 text-xs text-blue-600 dark:text-blue-300">
                      {g}
                    </span>
                  ))}
                </dd>
              </div>
            </dl>
          </div>

          <Link
            to={`/detonados/detonado-${game.slug}`}
            className="mt-5 flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
          >
            <GiFire size={16} />
            {t('games.seeWalkthrough')}
          </Link>
        </aside>
      </div>
    </div>
  );
}
