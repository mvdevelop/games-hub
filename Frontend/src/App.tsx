import { Routes, Route, Link } from 'react-router-dom';
import { FaArrowRight, FaBookOpen, FaComments, FaStar, FaUsers } from 'react-icons/fa6';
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
    <div className="fade-in space-y-12 pb-8">
      <section className="relative isolate overflow-hidden rounded-gh-lg border border-gh-border bg-gh-surface px-6 py-12 shadow-gh-card sm:px-10 lg:px-16 lg:py-20">
        <div className="pointer-events-none absolute -right-24 -top-24 -z-10 h-72 w-72 rounded-full bg-cyan-400/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 left-1/3 -z-10 h-80 w-80 rounded-full bg-blue-500/15 blur-3xl" />
        <div className="max-w-3xl">
          <span className="inline-flex rounded-full border border-gh-primary/40 bg-gh-primary-muted px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-gh-primary">
            {t('home.badge')}
          </span>
          <h1 className="mt-5 text-4xl font-black tracking-tight text-gh-text sm:text-5xl lg:text-6xl">
            {t('home.title')}<span className="text-cyan-400">.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-gh-text-muted sm:text-lg">{t('home.subtitle')}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/detonados" className="inline-flex min-h-11 items-center gap-2 rounded-gh-md bg-gh-primary px-5 py-3 font-bold text-white shadow-lg shadow-blue-500/20 transition-colors hover:bg-gh-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-gh-surface">
              <GiFire size={18} /> {t('home.ctaWalkthroughs')}
            </Link>
            <Link to="/quiz" className="inline-flex min-h-11 items-center gap-2 rounded-gh-md border border-gh-border bg-gh-surface-raised px-5 py-3 font-bold text-gh-text transition-colors hover:border-gh-primary/60 hover:bg-gh-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-gh-surface">
              <GiLightBulb size={18} /> {t('home.ctaQuiz')}
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="home-explore-heading">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-gh-primary">Games-Hub</p>
            <h2 id="home-explore-heading" className="mt-1 text-2xl font-black tracking-tight text-gh-text sm:text-3xl">{t('home.explore')}</h2>
          </div>
          <span className="hidden text-sm text-gh-text-muted sm:block">{modules.length} áreas</span>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map((m, index) => (
            <Link key={m.title} to={m.to} className={`group rounded-gh-lg border border-gh-border bg-gh-surface p-5 shadow-gh-card transition-all duration-200 hover:-translate-y-1 hover:border-gh-primary/60 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 ${index === 0 ? 'sm:col-span-2 lg:col-span-1' : ''}`}>
              <div className="mb-4 flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-gh-md bg-gh-primary-muted text-gh-primary transition-colors group-hover:bg-gh-primary group-hover:text-white">{m.icon}</span>
                <span aria-hidden="true" className="text-lg text-gh-text-muted transition-transform group-hover:translate-x-1 group-hover:text-gh-primary">→</span>
              </div>
              <h3 className="font-bold text-gh-text">{m.title}</h3>
              <p className="mt-2 text-sm leading-6 text-gh-text-muted">{m.desc}</p>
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
    <div className="min-h-screen bg-gh-bg text-gh-text">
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

      <footer className="mt-20 border-t border-gh-border py-8">
        <div className="container mx-auto px-4 text-center text-sm text-gh-text-muted">
          <p>{t('common.rights')}</p>
        </div>
      </footer>

      {/* PWA: banner offline + prompt de instalação */}
      <PwaControls />
    </div>
  );
}

export default App;
