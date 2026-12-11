import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { GiDuel, GiFire, GiRobotGolem, GiCometSpark } from 'react-icons/gi';
import { battlesApi } from '../../services/battles';
import { useAuth } from '../../contexts/AuthContext';

export default function BattleLobby() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [joinCode, setJoinCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [recent, setRecent] = useState<
    {
      code: string;
      winner: { username: string } | null;
      loser: { username: string } | null;
      pointsAwarded: number;
      finishedAt: string | null;
    }[]
  >([]);

  // resultados recentes das batalhas (API; demo vazio se offline)
  useEffect(() => {
    let alive = true;
    battlesApi
      .leaderboard(6)
      .then((entries) => {
        if (alive) setRecent(entries);
      })
      .catch(() => {
        if (alive) setRecent([]);
      });
    return () => {
      alive = false;
    };
  }, []);

  const create = async (): Promise<void> => {
    setBusy(true);
    try {
      const code = await battlesApi.createRoom();
      toast.success(`Sala ${code} criada!`);
      navigate(`/battles/room/${code}`);
    } catch {
      // backend offline → modo CPU (local)
      toast.info('Servidor offline — iniciando batalha contra a CPU.');
      navigate('/battles/room/CPU?cpu=1');
    } finally {
      setBusy(false);
    }
  };

  const join = async (): Promise<void> => {
    const code = joinCode.trim().toUpperCase();
    if (code.length !== 6) {
      toast.warning('O código tem 6 caracteres (ex.: AB3CD9).');
      return;
    }
    setBusy(true);
    try {
      await battlesApi.joinRoom(code);
      navigate(`/battles/room/${code}`);
    } catch {
      if (code === 'CPU') {
        navigate('/battles/room/CPU?cpu=1');
        return;
      }
      toast.error('Sala não encontrada ou indisponível. Verifique o código.');
    } finally {
      setBusy(false);
    }
  };

  const vsCpu = (): void => {
    navigate('/battles/room/CPU?cpu=1');
  };

  return (
    <div className="fade-in">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">
          <span className="bg-gradient-to-r from-blue-500 to-cyan-400 bg-clip-text text-transparent">
            Batalhas
          </span>
        </h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          Desafie outro jogador em tempo real — estilo Show do Milhão. Escada de R$ 1.000 a
          R$ 1.000.000; errou, perdeu (com checkpoint de R$ 100 mil).
        </p>
      </header>

      {!user && (
        <div className="mb-6 rounded-xl border border-cyan-500/40 bg-cyan-500/10 p-4 text-sm text-cyan-200">
          <strong>Modo demonstração:</strong> você está logado como convidado. Entre com
          <Link to="/login" className="mx-1 font-semibold underline">
            sua conta
          </Link>
          para salvar pontos e aparecer no ranking.
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-3">
        {/* Criar sala */}
        <section className="rounded-2xl border border-zinc-300 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900/70 p-6">
          <div className="mb-3 flex items-center gap-2">
            <GiDuel size={24} className="text-blue-400" />
            <h2 className="text-lg font-bold text-zinc-900 dark:text-white">Criar sala</h2>
          </div>
          <p className="mb-4 text-sm text-zinc-600 dark:text-zinc-400">
            Gere um código de 6 caracteres e compartilhe com o seu oponente.
          </p>
          <button
            type="button"
            onClick={() => void create()}
            disabled={busy}
            className="w-full rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 py-2.5 font-semibold text-zinc-900 dark:text-white transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {busy ? '...' : 'Criar sala agora'}
          </button>
        </section>

        {/* Entrar por código */}
        <section className="rounded-2xl border border-zinc-300 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900/70 p-6">
          <div className="mb-3 flex items-center gap-2">
            <GiFire size={24} className="text-cyan-400" />
            <h2 className="text-lg font-bold text-zinc-900 dark:text-white">Entrar em sala</h2>
          </div>
          <p className="mb-4 text-sm text-zinc-600 dark:text-zinc-400">
            Digite o código que recebeu. Digite <code className="text-cyan-300">CPU</code>{' '}
            para jogar contra a máquina.
          </p>
          <div className="flex gap-2">
            <input
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              maxLength={6}
              placeholder="AB3CD9"
              aria-label="Código da sala"
              className="w-full rounded-lg border border-zinc-400 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 px-4 py-2.5 font-mono uppercase text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
            <button
              type="button"
              onClick={() => void join()}
              disabled={busy}
              className="shrink-0 rounded-lg border border-zinc-400 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-4 py-2.5 font-semibold text-zinc-800 dark:text-zinc-200 transition-colors hover:bg-zinc-200 dark:hover:bg-zinc-800 disabled:opacity-50"
            >
              Entrar
            </button>
          </div>
          <button
            type="button"
            onClick={vsCpu}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-200 dark:bg-zinc-800 py-2 text-sm font-semibold text-zinc-700 dark:text-zinc-300 transition-colors hover:bg-zinc-300 dark:hover:bg-zinc-700"
          >
            <GiRobotGolem size={16} />
            Batalha rápida vs CPU
          </button>
        </section>

        {/* Recentes */}
        <section className="rounded-2xl border border-zinc-300 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900/70 p-6">
          <div className="mb-3 flex items-center gap-2">
            <GiCometSpark size={24} className="text-yellow-400" />
            <h2 className="text-lg font-bold text-zinc-900 dark:text-white">Últimas batalhas</h2>
          </div>
          {recent.length === 0 ? (
            <p className="text-sm text-zinc-500 dark:text-zinc-500">Nenhuma partida registrada ainda.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {recent.map((b, i) => (
                <li
                  key={`${b.code}-${i}`}
                  className="flex items-center justify-between rounded-lg bg-zinc-50/60 dark:bg-zinc-950/60 px-3 py-2"
                >
                  <span className="font-mono text-cyan-300">{b.code}</span>
                  <span className="text-zinc-600 dark:text-zinc-400">
                    {b.winner?.username ?? '—'} venceu {b.loser?.username ?? '—'}
                  </span>
                  <span className="font-semibold text-blue-400">+{b.pointsAwarded}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
