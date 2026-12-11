import { Routes, Route, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { GiFire, GiLightBulb, GiDuel, GiTrophy, GiNewspaper, GiGamepad } from 'react-icons/gi';
import { FaUsers } from 'react-icons/fa6';
import Navbar from './components/Navbar';
import ErrorBoundary from './components/ErrorBoundary';
import WalkthroughsList from './pages/detonados/WalkthroughsList';
import WalkthroughDetail from './pages/detonados/WalkthroughDetail';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Profile from './pages/Profile';
import QuizHome from './pages/quiz/QuizHome';
import QuizPlay from './pages/quiz/QuizPlay';
import BattleLobby from './pages/battles/BattleLobby';
import BattleRoom from './pages/battles/BattleRoom';
import Ranking from './pages/ranking/Ranking';
import NewsList from './pages/news/NewsList';
import NewsDetail from './pages/news/NewsDetail';
import GamesList from './pages/games/GamesList';
import GameDetail from './pages/games/GameDetail';
import ForumHome from './pages/forum/ForumHome';
import ForumThread from './pages/forum/ForumThread';
import PwaControls from './components/PwaControls';

/**
 * Home: hero + módulos do site. News/Games/Forum entram agora como
 * rotas reais (não mais "em breve"); a navbar segue com 5 itens.
 */
const Home = () => {
  const { t } = useTranslation();
  const modules = [
    { icon: <GiNewspaper size={22} />, title: t('home.modules.news.title'), desc: t('home.modules.news.desc'), to: '/news' },
    { icon: <GiGamepad size={22} />, title: t('home.modules.games.title'), desc: t('home.modules.games.desc'), to: '/games' },
    { icon: <GiFire size={22} />, title: t('home.modules.walkthroughs.title'), desc: t('home.modules.walkthroughs.desc'), to: '/detonados' },
    { icon: <GiLightBulb size={22} />, title: t('home.modules.quiz.title'), desc: t('home.modules.quiz.desc'), to: '/quiz' },
    { icon: <GiDuel size={22} />, title: t('home.modules.battles.title'), desc: t('home.modules.battles.desc'), to: '/battles' },
    { icon: <GiTrophy size={22} />, title: t('home.modules.ranking.title'), desc: t('home.modules.ranking.desc'), to: '/ranking' },
    { icon: <FaUsers size={22} />, title: t('home.modules.forum.title'), desc: t('home.modules.forum.desc'), to: '/forum' },
  ];

  return (
    <div className="fade-in">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl border border-zinc-300 dark:border-zinc-800 bg-gradient-to-br from-zinc-200 dark:from-zinc-900 to-zinc-50 dark:to-zinc-950 px-8 py-16">
        <div className="max-w-2xl">
          <span className="mb-4 inline-block rounded-full border border-blue-500/40 bg-zinc-50/60 dark:bg-zinc-950/60 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-blue-400">
            {t('home.badge')}
          </span>
          <h1 className="text-4xl font-bold text-zinc-900 dark:text-white md:text-5xl">
            <span className="bg-gradient-to-r from-blue-500 to-cyan-400 bg-clip-text text-transparent">
              {t('home.title')}
            </span>
          </h1>
          <p className="mt-4 text-lg text-zinc-600 dark:text-zinc-400">{t('home.subtitle')}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/detonados"
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-3 font-semibold text-zinc-900 dark:text-white transition-opacity hover:opacity-90"
            >
              <GiFire size={18} />
              {t('home.ctaWalkthroughs')}
            </Link>
            <Link
              to="/quiz"
              className="inline-flex items-center gap-2 rounded-lg border border-zinc-400 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-5 py-3 font-semibold text-zinc-800 dark:text-zinc-200 transition-colors hover:bg-zinc-200 dark:hover:bg-zinc-800"
            >
              <GiLightBulb size={18} />
              {t('home.ctaQuiz')}
            </Link>
          </div>
        </div>
      </section>

      {/* Módulos */}
      <section className="mt-10">
        <h2 className="mb-4 text-2xl font-bold text-zinc-900 dark:text-white">{t('home.explore')}</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map((m) => (
            <Link
              key={m.title}
              to={m.to}
              className="group rounded-xl border border-zinc-300 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/60 p-5 transition-all duration-200 hover:-translate-y-1 hover:border-blue-500/50"
            >
              <div className="mb-3 flex items-center gap-3">
                <span className="text-blue-400 transition-transform group-hover:scale-110">{m.icon}</span>
                <h3 className="font-semibold text-zinc-900 dark:text-white">{m.title}</h3>
              </div>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">{m.desc}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};

const NotFound = () => {
  const { t } = useTranslation();
  return (
    <div className="text-center py-20">
      <h2 className="text-3xl font-bold text-zinc-900 dark:text-white mb-4">404</h2>
      <p className="text-zinc-600 dark:text-zinc-400 mb-6">{t('common.notFound')}</p>
      <Link to="/" className="text-blue-500 hover:text-blue-300">
        {t('common.backHome')}
      </Link>
    </div>
  );
};

function App() {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white">
      <Navbar />
      <main className="container mx-auto px-4 pt-24">
        <ErrorBoundary>
          <Routes>
            <Route path="/" element={<Home />} />

            {/* Detonados (renderiza Frontend/public/games-content) */}
            <Route path="/detonados" element={<WalkthroughsList />} />
            <Route path="/detonados/:slug" element={<WalkthroughDetail />} />

            {/* Auth */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Perfil (protegido) */}
            <Route path="/profile" element={<Profile />} />

            {/* Quiz */}
            <Route path="/quiz" element={<QuizHome />} />
            <Route path="/quiz/play" element={<QuizPlay />} />

            {/* Batalhas */}
            <Route path="/battles" element={<BattleLobby />} />
            <Route path="/battles/room/:code" element={<BattleRoom />} />

            {/* Ranking */}
            <Route path="/ranking" element={<Ranking />} />

            {/* Notícias / Games / Fórum (API /api/v1) */}
            <Route path="/news" element={<NewsList />} />
            <Route path="/news/:slug" element={<NewsDetail />} />
            <Route path="/games" element={<GamesList />} />
            <Route path="/games/:slug" element={<GameDetail />} />
            <Route path="/forum" element={<ForumHome />} />
            {/* /forum/thread/:slug é mais específico que /forum/:slug (ranking do v6) */}
            <Route path="/forum/thread/:slug" element={<ForumThread />} />
            <Route path="/forum/:slug" element={<ForumHome />} />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </ErrorBoundary>
      </main>

      <footer className="mt-20 py-8 border-t border-zinc-300 dark:border-zinc-800">
        <div className="container mx-auto px-4 text-center text-zinc-600 dark:text-zinc-500 text-sm">
          <p>{t('common.rights')}</p>
        </div>
      </footer>

      {/* PWA: banner offline + prompt de instalação */}
      <PwaControls />
    </div>
  );
}

export default App;
