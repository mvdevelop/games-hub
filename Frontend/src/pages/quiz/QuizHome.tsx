import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation, Trans } from 'react-i18next';
import { GiLightBulb, GiCalendar, GiFire } from 'react-icons/gi';
import { quizApi, LOCAL_QUIZ } from '../../services/quiz';
import { useAuth } from '../../contexts/AuthContext';
import { useState, useEffect } from 'react';

const DIFFICULTIES = [
  { id: 'easy', key: 'quiz.easy', color: 'text-emerald-400' },
  { id: 'medium', key: 'quiz.medium', color: 'text-yellow-400' },
  { id: 'hard', key: 'quiz.hard', color: 'text-red-400' },
] as const;

export default function QuizHome() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [dailyStatus, setDailyStatus] = useState<{
    available: boolean;
    claimedXp: number;
    via: 'api' | 'static' | null;
  } | null>(null);
  const [category, setCategory] = useState('geral');
  const [difficulty, setDifficulty] = useState('easy');

  // status do desafio diário (via API; senão mostra estado demo)
  useEffect(() => {
    let alive = true;
    if (!user) {
      if (alive) setDailyStatus({ available: false, claimedXp: 0, via: 'static' });
      return;
    }
    quizApi
      .dailyStatus()
      .then((s) => {
        if (alive) setDailyStatus({ ...s, via: 'api' });
      })
      .catch(() => {
        if (alive) setDailyStatus({ available: true, claimedXp: 0, via: 'static' });
      });
    return () => {
      alive = false;
    };
  }, [user]);

  const localCount = useMemo(
    () => LOCAL_QUIZ.filter((q) => q.difficulty === difficulty).length,
    [difficulty],
  );

  const start = (source: 'api' | 'local') => {
    sessionStorage.setItem(
      'gh-quiz',
      JSON.stringify({
        source,
        category,
        difficulty,
        startAt: Date.now(),
      }),
    );
    // navega para a página do runner
    window.location.assign(`/quiz/play?src=${source}&cat=${category}&diff=${difficulty}`);
  };

  return (
    <div className="fade-in">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">
          <span className="bg-gradient-to-r from-blue-500 to-cyan-400 bg-clip-text text-transparent">
            {t('quiz.title')}
          </span>
        </h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          {user ? t('quiz.subtitleAuthed') : t('quiz.subtitleGuest')}
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        {/* Runner */}
        <section className="rounded-2xl border border-zinc-300 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900/70 p-6">
          <h2 className="mb-4 text-xl font-bold text-zinc-900 dark:text-white">{t('quiz.quickGame')}</h2>

          <div className="mb-5">
            <p className="mb-2 text-sm text-zinc-600 dark:text-zinc-400">{t('quiz.category')}</p>
            <div className="flex flex-wrap gap-2">
              {['geral', category].filter((v, i, a) => a.indexOf(v) === i).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-full px-4 py-1.5 text-sm capitalize transition-colors ${
                    category === cat
                      ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-zinc-900 dark:text-white'
                      : 'border border-zinc-400 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-6">
            <p className="mb-2 text-sm text-zinc-600 dark:text-zinc-400">{t('quiz.difficulty')}</p>
            <div className="flex flex-wrap gap-2">
              {DIFFICULTIES.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDifficulty(d.id)}
                  className={`rounded-full px-4 py-1.5 text-sm transition-colors ${
                    difficulty === d.id
                      ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-zinc-900 dark:text-white'
                      : 'border border-zinc-400 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800'
                  }`}
                >
                  <span className={d.color}>{t(d.key)}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => start('api')}
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2.5 font-semibold text-zinc-900 dark:text-white transition-opacity hover:opacity-90"
            >
              <GiFire size={16} />
              {t('quiz.server')}
            </button>
            <button
              type="button"
              onClick={() => start('local')}
              className="inline-flex items-center gap-2 rounded-lg border border-zinc-400 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-5 py-2.5 font-semibold text-zinc-800 dark:text-zinc-200 transition-colors hover:bg-zinc-200 dark:hover:bg-zinc-800"
            >
              <GiLightBulb size={16} />
              {t('quiz.offline')} ({localCount} {t('quiz.offlineCount')})
            </button>
          </div>
        </section>

        {/* Desafio diário */}
        <aside className="rounded-2xl border border-zinc-300 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900/70 p-6">
          <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-zinc-900 dark:text-white">
            <GiCalendar size={20} className="text-cyan-400" />
            {t('quiz.daily')}
          </h2>
          {!user ? (
            <div className="space-y-3">
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                <Trans
                  i18nKey="quiz.dailyLogin"
                  values={{
                    cta: (
                      <Link to="/login" className="text-blue-400 hover:underline">
                        {t('nav.login')}
                      </Link>
                    ),
                  }}
                />
              </p>
            </div>
          ) : dailyStatus ? (
            dailyStatus.available ? (
              <div className="space-y-3">
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  {dailyStatus.via === 'api' ? t('quiz.dailyReady') : t('quiz.dailyDemo')}
                </p>
                <button
                  type="button"
                  onClick={() => start(dailyStatus.via === 'api' ? 'api' : 'local')}
                  className="w-full rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 py-2.5 font-semibold text-zinc-900 dark:text-white transition-opacity hover:opacity-90"
                >
                  {t('quiz.playDaily')}
                </button>
              </div>
            ) : (
              <p className="text-sm text-emerald-400">
                ✔ {t('quiz.dailyDone')} ({dailyStatus.claimedXp} {t('profile.xp')}). {t('quiz.dailyBack')}
              </p>
            )
          ) : (
            <p className="text-sm text-zinc-500 dark:text-zinc-500">{t('common.loading')}</p>
          )}
        </aside>
      </div>
    </div>
  );
}
