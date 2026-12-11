import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { GiLightBulb, GiCalendar, GiFire } from 'react-icons/gi';
import { quizApi, LOCAL_QUIZ } from '../../services/quiz';
import { useAuth } from '../../contexts/AuthContext';
import { useState, useEffect } from 'react';

const DIFFICULTIES = [
  { id: 'easy', label: 'Fácil', color: 'text-emerald-400' },
  { id: 'medium', label: 'Média', color: 'text-yellow-400' },
  { id: 'hard', label: 'Difícil', color: 'text-red-400' },
] as const;

const CATEGORIES = ['geral', 'video-games', 'esportes', 'fps', 'rpg', 'naruto'];

export default function QuizHome() {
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
            Quiz
          </span>
        </h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          {user
            ? 'Ganhe XP a cada acerto — o multiplicador de sequência sobe a cada 5 vitórias.'
            : 'Jogue de graça! Crie uma conta para registrar seus resultados e ganhar XP.'}
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        {/* Runner */}
        <section className="rounded-2xl border border-zinc-300 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900/70 p-6">
          <h2 className="mb-4 text-xl font-bold text-zinc-900 dark:text-white">Jogo rápido</h2>

          <div className="mb-5">
            <p className="mb-2 text-sm text-zinc-600 dark:text-zinc-400">Categoria</p>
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
            <p className="mb-2 text-sm text-zinc-600 dark:text-zinc-400">Dificuldade</p>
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
                  <span className={d.color}>{d.label}</span>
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
              Iniciar via servidor
            </button>
            <button
              type="button"
              onClick={() => start('local')}
              className="inline-flex items-center gap-2 rounded-lg border border-zinc-400 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-5 py-2.5 font-semibold text-zinc-800 dark:text-zinc-200 transition-colors hover:bg-zinc-200 dark:hover:bg-zinc-800"
            >
              <GiLightBulb size={16} />
              Jogar offline ({localCount} perguntas locais)
            </button>
          </div>
        </section>

        {/* Desafio diário */}
        <aside className="rounded-2xl border border-zinc-300 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900/70 p-6">
          <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-zinc-900 dark:text-white">
            <GiCalendar size={20} className="text-cyan-400" />
            Desafio diário
          </h2>
          {!user ? (
            <div className="space-y-3">
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                10 perguntas por dia com XP em dobro.{' '}
                <Link to="/login" className="text-blue-400 hover:underline">
                  Entre
                </Link>{' '}
                para liberar.
              </p>
            </div>
          ) : dailyStatus ? (
            dailyStatus.available ? (
              <div className="space-y-3">
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  {dailyStatus.via === 'api'
                    ? 'Seu desafio de hoje está pronto!'
                    : 'Modo demo: simule o desafio para ganhar XP.'}
                </p>
                <button
                  type="button"
                  onClick={() => start(dailyStatus.via === 'api' ? 'api' : 'local')}
                  className="w-full rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 py-2.5 font-semibold text-zinc-900 dark:text-white transition-opacity hover:opacity-90"
                >
                  Jogar desafio de hoje
                </button>
              </div>
            ) : (
              <p className="text-sm text-emerald-400">
                ✔ Concluído hoje ({dailyStatus.claimedXp} XP). Volte amanhã!
              </p>
            )
          ) : (
            <p className="text-sm text-zinc-500 dark:text-zinc-500">Carregando...</p>
          )}
        </aside>
      </div>
    </div>
  );
}
