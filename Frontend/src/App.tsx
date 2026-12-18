import { useEffect, useState } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import { FaArrowRight, FaBookOpen, FaComments, FaUsers, FaStar } from 'react-icons/fa6';
import { useTranslation } from 'react-i18next';
import { GiFire, GiLightBulb, GiDuel, GiTrophy, GiNewspaper, GiGamepad } from 'react-icons/gi';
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
import { gamesApi } from './services/games';
import type { GameItem } from './types';
import { Card, Skeleton } from './components/ui';

/**
 * Home: hero + módulos do site. News/Games/Forum entram agora como
 * rotas reais (não mais "em breve"); a navbar segue com 5 itens.
 */
const Home = () => {
  const { t } = useTranslation();
  const [featuredGames, setFeaturedGames] = useState<GameItem[]>([]);
  const [gamesLoading, setGamesLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    gamesApi.external({ limit: 6 }).then((response) => {
      if (alive) setFeaturedGames(response.data.items);
    }).catch(() => {
      if (alive) setFeaturedGames([]);
    }).finally(() => {
      if (alive) setGamesLoading(false);
    });
    return () => { alive = false; };
  }, []);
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
    <div className="fade-in space-y-16 pb-8">
      <section className="relative isolate -mx-4 min-h-[34rem] overflow-hidden bg-gh-surface shadow-none sm:min-h-[38rem] lg:min-h-[42rem]">
        <img src="/home-banner.jpg" alt="" aria-hidden="true" className="absolute inset-0 -z-20 h-full w-full object-cover object-[58%_center] sm:object-center" />
        {/* A imagem ocupa toda a hero; as máscaras criam uma área de leitura sem esconder a arte. */}
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(9_15_28/.96)_0%,rgb(9_15_28/.84)_34%,rgb(9_15_28/.25)_72%,rgb(9_15_28/.08)_100%)]" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,rgb(9_15_28/.78)_0%,transparent_45%,rgb(9_15_28/.18)_100%)]" />
        <div className="absolute inset-0 -z-10 bg-cyan-400/5 mix-blend-screen" />
        <div className="flex min-h-[34rem] items-end px-6 py-12 sm:min-h-[38rem] sm:px-10 sm:py-16 lg:min-h-[42rem] lg:px-16 lg:py-20">
          <div className="max-w-2xl">
            <span className="inline-flex rounded-full border border-cyan-200/40 bg-slate-950/45 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-cyan-200 backdrop-blur-sm">{t('home.badge')}</span>
            <h1 className="mt-5 max-w-xl text-4xl font-black tracking-tight text-white drop-shadow-lg sm:text-5xl lg:text-7xl">{t('home.title')}<span className="text-cyan-400">.</span></h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-100 drop-shadow sm:text-lg">{t('home.subtitle')}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/detonados" className="inline-flex min-h-11 items-center gap-2 rounded-gh-md bg-gh-primary px-5 py-3 font-bold text-white shadow-lg shadow-blue-500/20 transition-colors hover:bg-gh-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"><GiFire size={18} /> {t('home.ctaWalkthroughs')}</Link>
              <Link to="/quiz" className="inline-flex min-h-11 items-center gap-2 rounded-gh-md border border-gh-border bg-gh-surface-raised px-5 py-3 font-bold text-gh-text transition-colors hover:border-gh-primary/60"><GiLightBulb size={18} /> {t('home.ctaQuiz')}</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Números da plataforma">
        {[['+100', 'guias completos'], ['7', 'áreas para explorar'], ['1v1', 'batalhas ao vivo'], ['24/7', 'conteúdo disponível']].map(([value, label]) => <div key={label} className="rounded-gh-lg border border-gh-border bg-gh-surface p-5"><p className="text-2xl font-black text-gh-primary sm:text-3xl">{value}</p><p className="mt-1 text-xs text-gh-text-muted sm:text-sm">{label}</p></div>)}
      </section>

      <section aria-labelledby="home-games-heading">
        <div className="mb-5 flex items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-cyan-400">Catálogo IGDB</p><h2 id="home-games-heading" className="mt-1 text-2xl font-black tracking-tight text-gh-text sm:text-3xl">Jogos em destaque</h2></div><Link to="/games" className="inline-flex items-center gap-2 text-sm font-bold text-gh-primary hover:text-cyan-400">Ver catálogo <FaArrowRight size={13} /></Link></div>
        {gamesLoading ? <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">{[1, 2, 3].map((id) => <Card key={id} className="overflow-hidden p-0"><Skeleton className="aspect-[16/9] rounded-none" /><div className="space-y-3 p-5"><Skeleton className="h-5 w-3/4" /><Skeleton className="h-4 w-full" /><Skeleton className="h-3 w-1/2" /></div></Card>)}</div> : featuredGames.length > 0 ? <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">{featuredGames.slice(0, 6).map((game) => <Link key={game.id} to={`/games/${game.slug}`} className="group overflow-hidden rounded-gh-lg border border-gh-border bg-gh-surface shadow-gh-card transition-all hover:-translate-y-1 hover:border-gh-primary/60"><div className="relative aspect-[16/9] overflow-hidden bg-gh-surface-raised">{game.coverUrl ? <img src={game.coverUrl} alt={game.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" /> : <div className="flex h-full items-center justify-center"><GiGamepad size={48} className="text-gh-primary/50" /></div>}<div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 to-transparent" /><span className="absolute bottom-3 left-4 text-xs font-semibold text-cyan-300">{game.genres.slice(0, 2).join(' · ') || 'Games'}</span></div><div className="p-4"><h3 className="font-bold text-gh-text group-hover:text-gh-primary">{game.title}</h3><p className="mt-2 line-clamp-2 text-sm text-gh-text-muted">{game.description}</p><span className="mt-3 inline-flex items-center gap-1 text-xs text-gh-text-muted"><FaStar className="text-yellow-400" /> Catálogo IGDB</span></div></Link>)}</div> : <Card className="p-8 text-center"><p className="text-gh-text-muted">O catálogo externo está temporariamente indisponível.</p><Link to="/games" className="mt-3 inline-block font-semibold text-gh-primary">Explorar jogos</Link></Card>}
      </section>

      <section aria-labelledby="home-explore-heading">
        <div className="mb-5 flex items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-gh-primary">Games-Hub</p><h2 id="home-explore-heading" className="mt-1 text-2xl font-black tracking-tight text-gh-text sm:text-3xl">{t('home.explore')}</h2></div><span className="hidden text-sm text-gh-text-muted sm:block">{modules.length} áreas</span></div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">{modules.map((m, index) => <Link key={m.title} to={m.to} className={`group rounded-gh-lg border border-gh-border bg-gh-surface p-5 shadow-gh-card transition-all duration-200 hover:-translate-y-1 hover:border-gh-primary/60 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 ${index === 0 ? 'sm:col-span-2 lg:col-span-1' : ''}`}><div className="mb-4 flex items-center justify-between"><span className="flex h-11 w-11 items-center justify-center rounded-gh-md bg-gh-primary-muted text-gh-primary transition-colors group-hover:bg-gh-primary group-hover:text-white">{m.icon}</span><FaArrowRight aria-hidden="true" className="text-gh-text-muted transition-transform group-hover:translate-x-1 group-hover:text-gh-primary" /></div><h3 className="font-bold text-gh-text">{m.title}</h3><p className="mt-2 text-sm leading-6 text-gh-text-muted">{m.desc}</p></Link>)}</div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-gh-lg border border-gh-border bg-gh-surface p-7"><div className="flex items-center gap-3"><FaBookOpen className="text-cyan-400" /><h2 className="text-xl font-black text-gh-text">Guias que acompanham sua jornada</h2></div><p className="mt-3 leading-7 text-gh-text-muted">Encontre detonados organizados, checklists interativos e materiais para aproveitar cada fase dos seus jogos favoritos.</p><Link to="/detonados" className="mt-5 inline-flex items-center gap-2 font-bold text-gh-primary hover:text-cyan-400">Explorar detonados <FaArrowRight size={13} /></Link></div>
        <div className="rounded-gh-lg border border-gh-border bg-gh-surface p-7"><div className="flex items-center gap-3"><FaComments className="text-cyan-400" /><h2 className="text-xl font-black text-gh-text">Uma comunidade para compartilhar</h2></div><p className="mt-3 leading-7 text-gh-text-muted">Participe de discussões, descubra recomendações e compartilhe suas melhores experiências com outros jogadores.</p><Link to="/forum" className="mt-5 inline-flex items-center gap-2 font-bold text-gh-primary hover:text-cyan-400">Visitar o fórum <FaArrowRight size={13} /></Link></div>
      </section>

      <section className="rounded-gh-lg border border-gh-primary/30 bg-gh-primary-muted px-6 py-10 text-center sm:px-10"><FaUsers className="mx-auto text-3xl text-gh-primary" /><h2 className="mt-3 text-2xl font-black text-gh-text">Pronto para subir de nível?</h2><p className="mx-auto mt-2 max-w-xl text-gh-text-muted">Crie seu perfil, acompanhe seu XP e faça parte da próxima geração de comunidades gamer.</p><Link to="/register" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-gh-md bg-gh-primary px-5 py-3 font-bold text-white hover:bg-gh-primary-hover">Criar minha conta <FaArrowRight size={13} /></Link></section>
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

      <footer className="mt-20 border-t border-gh-border bg-gh-bg-deep">
        <div className="container mx-auto grid gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2"><div className="flex items-center gap-2 text-lg font-black text-gh-text"><GiGamepad className="text-gh-primary" /> Games-Hub</div><p className="mt-3 max-w-sm text-sm leading-6 text-gh-text-muted">Sua central para descobrir jogos, encontrar guias, testar conhecimentos e jogar com a comunidade.</p></div>
          <div><h2 className="font-bold text-gh-text">Explorar</h2><div className="mt-3 space-y-2 text-sm text-gh-text-muted"><Link className="block hover:text-gh-primary" to="/games">Jogos</Link><Link className="block hover:text-gh-primary" to="/news">Notícias</Link><Link className="block hover:text-gh-primary" to="/detonados">Detonados</Link></div></div>
          <div><h2 className="font-bold text-gh-text">Comunidade</h2><div className="mt-3 space-y-2 text-sm text-gh-text-muted"><Link className="block hover:text-gh-primary" to="/forum">Fórum</Link><Link className="block hover:text-gh-primary" to="/ranking">Ranking</Link><Link className="block hover:text-gh-primary" to="/battles">Batalhas</Link></div></div>
        </div>
        <div className="border-t border-gh-border"><div className="container mx-auto flex flex-col gap-2 px-4 py-5 text-xs text-gh-text-muted sm:flex-row sm:items-center sm:justify-between"><p>{t('common.rights')}</p><p>Feito para quem vive games.</p></div></div>
      </footer>

      {/* PWA: banner offline + prompt de instalação */}
      <PwaControls />
    </div>
  );
}

export default App;
