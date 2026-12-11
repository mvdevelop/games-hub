import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  GiTrophy,
  GiCrown,
  GiMedal,
  GiFlame,
  GiMedalSkull,
} from 'react-icons/gi';
import { leaderboardApi, DEMO_LEADERBOARD } from '../../services/leaderboard';
import { useAuth } from '../../contexts/AuthContext';
import type { LeaderboardView, PublicUser } from '../../types';

const BADGE_ICONS: Record<string, React.ReactNode> = {
  'first-win': <GiCrown size={16} />,
  'streak-5': <GiFlame size={16} />,
  'quiz-100': <GiMedal size={16} />,
  'top-10': <GiMedalSkull size={16} />,
};

function Podium({
  entries,
}: {
  entries: { user: PublicUser; rank: number }[];
}) {
  const { t } = useTranslation();
  // pódio visual: 2º - 1º - 3º
  const order = [entries[1], entries[0], entries[2]].filter(Boolean);
  const heights = ['h-24', 'h-32', 'h-20'];
  const labels = ['2º', '1º', '3º'];

  return (
    <div className="mb-8 flex items-end justify-center gap-4">
      {order.map((e, i) => (
        <div key={e.user.id} className="flex flex-col items-center">
          <div
            className={`mb-2 flex h-14 w-14 items-center justify-center rounded-full text-lg font-bold ${
              i === 1
                ? 'bg-gradient-to-br from-yellow-400 to-amber-600 text-black'
                : i === 0
                  ? 'bg-gradient-to-br from-zinc-400 dark:from-zinc-300 to-zinc-400 dark:to-zinc-500 text-zinc-500 dark:text-zinc-900'
                  : 'bg-gradient-to-br from-orange-400 to-orange-700 text-black'
            }`}
            aria-label={`${t('ranking.position')} ${labels[i]}`}
          >
            {e.user.displayName.charAt(0).toUpperCase()}
          </div>
          <div className="w-full text-center">
            <p className="text-sm font-semibold text-zinc-900 dark:text-white">{e.user.displayName}</p>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">
              {e.user.points.toLocaleString()} {t('ranking.pointsSuffix')}
            </p>
          </div>
          <div
            className={`mt-2 w-full ${heights[i]} rounded-t-lg bg-gradient-to-t from-zinc-300 dark:from-zinc-800 to-zinc-300 dark:to-zinc-700 border border-b-0 border-zinc-400 dark:border-zinc-600 flex items-start justify-center`}
          >
            <span className="mt-2 text-2xl font-black text-zinc-700 dark:text-zinc-300">{labels[i].replace('º', '')}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Ranking() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [view, setView] = useState<LeaderboardView | null>(null);
  const [source, setSource] = useState<'api' | 'static'>('static');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    leaderboardApi
      .top(100)
      .then((res) => {
        if (!alive) return;
        setView(res.data);
        setSource('api');
      })
      .catch(() => {
        if (!alive) return;
        const demo = DEMO_LEADERBOARD;
        // injeta o usuário logado na posição estimada (demo)
        if (user) {
          demo.you = { rank: 6 };
        }
        setView(demo);
        setSource('static');
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [user]);

  const top3 = useMemo(() => (view ? view.entries.slice(0, 3) : []), [view]);
  const rest = useMemo(() => (view ? view.entries.slice(3, 10) : []), [view]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24" role="status" aria-label={t('ranking.loading')}>
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-zinc-400 dark:border-zinc-700 border-t-cyan-500" />
      </div>
    );
  }

  if (!view) return null;

  return (
    <div className="fade-in">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">
          <span className="bg-gradient-to-r from-yellow-400 to-cyan-400 bg-clip-text text-transparent">
            {t('ranking.title')}
          </span>{' '}
          <span className="text-lg font-medium text-zinc-600 dark:text-zinc-400">· {view.season}</span>
        </h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          {t('ranking.subtitle')}
          {source === 'static' && (
            <span className="ml-1 text-xs text-zinc-500 dark:text-zinc-500">{t('ranking.demo')}</span>
          )}
          {view.you && (
            <span className="ml-2 rounded-full bg-cyan-500/20 px-3 py-0.5 text-xs font-semibold text-cyan-300">
              {t('ranking.youAt')} {view.you.rank}º {t('ranking.youPlace')}
            </span>
          )}
        </p>
      </header>

      <Podium entries={top3} />

      <div className="overflow-hidden rounded-2xl border border-zinc-300 dark:border-zinc-800">
        <table className="w-full text-sm">
          <thead className="bg-white dark:bg-zinc-900 text-left text-zinc-600 dark:text-zinc-400">
            <tr>
              <th className="px-4 py-3 font-medium">#</th>
              <th className="px-4 py-3 font-medium">{t('ranking.player')}</th>
              <th className="px-4 py-3 font-medium text-right">{t('ranking.level')}</th>
              <th className="px-4 py-3 font-medium text-right">{t('ranking.points')}</th>
              <th className="px-4 py-3 font-medium text-right">{t('ranking.streak')}</th>
            </tr>
          </thead>
          <tbody>
            {rest.map(({ user: u, rank }) => (
              <tr
                key={u.id}
                className="border-t border-zinc-300/60 dark:border-zinc-800/60 transition-colors hover:bg-zinc-200/60 dark:hover:bg-zinc-900/60"
              >
                <td className="px-4 py-3 font-bold text-zinc-600 dark:text-zinc-400">{rank}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 text-sm font-bold text-zinc-900 dark:text-white">
                      {u.displayName.charAt(0).toUpperCase()}
                    </span>
                    <div>
                      <p className="font-semibold text-zinc-900 dark:text-white">{u.displayName}</p>
                      {u.badges.length > 0 && (
                        <div className="mt-0.5 flex gap-1.5 text-yellow-400" aria-label={t('ranking.achievements')}>
                          {u.badges.slice(0, 4).map((b) => (
                            <span key={b.code} title={b.name}>
                              {BADGE_ICONS[b.code] ?? <GiMedal size={14} />}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-right text-zinc-700 dark:text-zinc-300">{u.level}</td>
                <td className="px-4 py-3 text-right font-semibold text-cyan-300">
                  {u.points.toLocaleString()}
                </td>
                <td className="px-4 py-3 text-right">
                  {u.currentStreak >= 3 ? (
                    <span className="inline-flex items-center gap-1 text-orange-400">
                      <GiFlame size={14} />
                      {u.currentStreak}
                    </span>
                  ) : (
                    <span className="text-zinc-500 dark:text-zinc-500">{u.currentStreak}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {view.entries.length === 0 && (
        <p className="py-16 text-center text-zinc-600 dark:text-zinc-400">
          <GiTrophy size={40} className="mx-auto mb-3 text-zinc-500 dark:text-zinc-600" />
          {t('ranking.empty')}
        </p>
      )}
    </div>
  );
}
