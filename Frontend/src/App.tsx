import { Routes, Route, Link } from 'react-router-dom';
import { GiFire, GiLightBulb, GiDuel, GiTrophy, GiNewspaper, GiGamepad } from 'react-icons/gi';
import Navbar from './components/Navbar';
import ErrorBoundary from './components/ErrorBoundary';
import ProtectedRoute from './components/ProtectedRoute';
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

/**
 * Home provisória: hero + módulos do site.
 * Notícias/Games/Fórum aparecem aqui como atalhos enquanto os
 * módulos da API não entram na navbar (mantida com 5 itens).
 */
const Home = () => (
  <div className="fade-in">
    {/* Hero */}
    <section className="relative overflow-hidden rounded-2xl border border-zinc-800 bg-gradient-to-br from-zinc-900 to-zinc-950 px-8 py-16">
      <div className="max-w-2xl">
        <span className="mb-4 inline-block rounded-full border border-pink-500/40 bg-zinc-950/60 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-pink-400">
          O hub do mundo dos games
        </span>
        <h1 className="text-4xl font-bold text-white md:text-5xl">
          <span className="bg-gradient-to-r from-pink-500 to-cyan-400 bg-clip-text text-transparent">
            Games-Hub
          </span>
        </h1>
        <p className="mt-4 text-lg text-zinc-400">
          Detonados completos, quiz diário, batalhas ao vivo estilo Show do Milhão
          e ranking global. Jogue, aprenda e conquiste.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/detonados"
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-pink-600 to-cyan-500 px-5 py-3 font-semibold text-white transition-opacity hover:opacity-90"
          >
            <GiFire size={18} />
            Ver detonados
          </Link>
          <Link
            to="/quiz"
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 px-5 py-3 font-semibold text-zinc-200 transition-colors hover:bg-zinc-800"
          >
            <GiLightBulb size={18} />
            Jogar quiz
          </Link>
        </div>
      </div>
    </section>

    {/* Módulos */}
    <section className="mt-10">
      <h2 className="mb-4 text-2xl font-bold text-white">Explore</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          { icon: <GiNewspaper size={22} />, title: 'Notícias', desc: 'Cobertura de lançamentos, esports e indústria.', to: '/detonados', soon: true },
          { icon: <GiGamepad size={22} />, title: 'Games', desc: 'Banco de jogos com reviews e notas da comunidade.', to: '/detonados', soon: true },
          { icon: <GiFire size={22} />, title: 'Detonados', desc: 'Guias completos: missões, desbloqueios e checklist 100%.', to: '/detonados' },
          { icon: <GiLightBulb size={22} />, title: 'Quiz', desc: 'Teste seu conhecimento com desafios diários.', to: '/quiz', soon: true },
          { icon: <GiDuel size={22} />, title: 'Batalhas', desc: '1v1 estilo Show do Milhão com prêmios em XP.', to: '/battles', soon: true },
          { icon: <GiTrophy size={22} />, title: 'Ranking', desc: 'Leaderboard global por estações.', to: '/ranking', soon: true },
        ].map((m) => (
          <Link
            key={m.title}
            to={m.to}
            className="group rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 transition-all duration-200 hover:-translate-y-1 hover:border-pink-500/50"
          >
            <div className="mb-3 flex items-center gap-3">
              <span className="text-pink-400 transition-transform group-hover:scale-110">{m.icon}</span>
              <h3 className="font-semibold text-white">{m.title}</h3>
              {'soon' in m && m.soon && (
                <span className="ml-auto rounded-full bg-zinc-800 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-zinc-500">
                  em breve
                </span>
              )}
            </div>
            <p className="text-sm text-zinc-400">{m.desc}</p>
          </Link>
        ))}
      </div>
    </section>
  </div>
);

const ComingSoon = ({ title }: { title: string }) => (
  <section className="py-24 text-center">
    <h1 className="text-3xl font-bold text-white">{title}</h1>
    <p className="mt-2 text-zinc-400">Módulo em construção — em breve por aqui.</p>
    <Link
      to="/"
      className="mt-6 inline-block text-sm text-pink-400 underline-offset-4 hover:underline"
    >
      Voltar para o início
    </Link>
  </section>
);

function App() {
  return (
    <div className="min-h-screen bg-zinc-950 text-white">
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

            {/* Compatibilidade histórica */}
            <Route path="/games" element={<ComingSoon title="Games" />} />
            <Route path="/forum" element={<ComingSoon title="Fórum" />} />
            <Route path="/news" element={<ComingSoon title="Notícias" />} />

            {/* Compatibilidade histórica + 404 */}
            <Route
              path="*"
              element={
                <div className="text-center py-20">
                  <h2 className="text-3xl font-bold text-white mb-4">404</h2>
                  <p className="text-zinc-400 mb-6">Página não encontrada.</p>
                  <Link to="/" className="text-pink-400 hover:text-pink-300">
                    Voltar para a página inicial
                  </Link>
                </div>
              }
            />
          </Routes>
        </ErrorBoundary>
      </main>

      <footer className="mt-20 py-8 border-t border-zinc-800">
        <div className="container mx-auto px-4 text-center text-zinc-500 text-sm">
          <p>© 2026 Games-Hub. Todos os direitos reservados.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
