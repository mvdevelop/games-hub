import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { GiCrown, GiMedal, GiFire, GiTrophy, GiDuel } from 'react-icons/gi';
import { useAuth } from '../contexts/AuthContext';
import ProtectedRoute from '../components/ProtectedRoute';

function ProfileInner() {
  const { t } = useTranslation();
  const { user } = useAuth();
  if (!user) return null;

  const stats = [
    { icon: <GiTrophy size={22} />, label: t('profile.points'), value: user.points.toLocaleString() },
    { icon: <GiFire size={22} />, label: t('profile.xp'), value: user.xp.toLocaleString() },
    { icon: <GiCrown size={22} />, label: t('profile.level'), value: String(user.level) },
    { icon: <GiDuel size={22} />, label: t('profile.wins'), value: String(user.battlesWon) },
  ];

  return (
    <div className="fade-in mx-auto max-w-3xl">
      <div className="mb-8 rounded-2xl border border-zinc-300 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900/70 p-8">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 text-2xl font-bold text-zinc-900 dark:text-white">
            {user.displayName.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">{user.displayName}</h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">@{user.username}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {user.badges.slice(0, 4).map((b) => (
                <span
                  key={b.code}
                  className="inline-flex items-center gap-1 rounded-full bg-zinc-200 dark:bg-zinc-800 px-2.5 py-0.5 text-xs text-zinc-700 dark:text-zinc-300"
                >
                  <GiMedal size={12} className="text-yellow-400" />
                  {b.name}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="rounded-xl border border-zinc-300 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 p-4 text-center">
              <div className="mb-2 flex justify-center text-blue-400">{s.icon}</div>
              <p className="text-xl font-bold text-zinc-900 dark:text-white">{s.value}</p>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-center gap-3">
        <Link
          to="/quiz"
          className="rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-zinc-900 dark:text-white transition-opacity hover:opacity-90"
        >
          {t('profile.earnMore')}
        </Link>
        <Link
          to="/ranking"
          className="rounded-lg border border-zinc-400 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-zinc-800 dark:text-zinc-200 transition-colors hover:bg-zinc-200 dark:hover:bg-zinc-800"
        >
          {t('profile.viewRanking')}
        </Link>
      </div>
    </div>
  );
}

const Profile = (): React.ReactElement => (
  <ProtectedRoute>
    <ProfileInner />
  </ProtectedRoute>
);

export default Profile;
