import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import {
  GiFire,
  GiDuel,
  GiReturnArrow,
  GiTrophy,
  GiSkullMask,
  GiRobotGolem,
  GiFlashGrenade,
} from 'react-icons/gi';
import {
  battlesApi,
  LADDER,
  CHECKPOINT_INDEX,
  pointsForLoss,
  pointsForWin,
  formatPrize,
  pickLocalBattleQuestion,
  botAnswerChance,
  type LocalBattleQuestion,
} from '../../services/battles';
import { useAuth } from '../../contexts/AuthContext';
import type { BattleRoomState } from '../../types';

type Phase = 'waiting' | 'live' | 'finished';

interface LocalState {
  phase: Phase;
  ladderIndex: number;
  currentTurn: 'you' | 'bot';
  question: LocalBattleQuestion | null;
  questionId: string | null;
  hidden: number[];
  fiftyUsed: boolean;
  skipUsed: boolean;
  deadline: number | null; // epoch ms
  result: {
    winner: string;
    reason: string;
    winPoints: number;
    lossPoints: number;
  } | null;
}

const initialLocal: LocalState = {
  phase: 'waiting',
  ladderIndex: 0,
  currentTurn: 'you',
  question: null,
  questionId: null,
  hidden: [],
  fiftyUsed: false,
  skipUsed: false,
  deadline: null,
  result: null,
};

export default function BattleRoom() {
  const { t } = useTranslation();
  const { code = '' } = useParams<{ code: string }>();
  const [params] = useSearchParams();
  const isCpu = params.get('cpu') === '1' || code.toUpperCase() === 'CPU';
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();

  // estado local (CPU) OU espelho do servidor (ao vivo)
  const [local, setLocal] = useState<LocalState>(initialLocal);
  const [remote, setRemote] = useState<BattleRoomState | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [countdown, setCountdown] = useState<number>(30);
  const [connectError, setConnectError] = useState<string | null>(null);
  const timers = useRef<number[]>([]);

  const clearTimers = useCallback((): void => {
    timers.current.forEach((t) => window.clearInterval(t));
    timers.current = [];
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  // ---------------------------------------------------------------
  // MODO CPU (offline)
  // ---------------------------------------------------------------

  const nextCpuQuestion = useCallback(
    (excludeId: string | null): LocalBattleQuestion | null =>
      pickLocalBattleQuestion(excludeId),
    [],
  );

  const startCpu = useCallback((): void => {
    const q = nextCpuQuestion(null);
    if (!q) {
      setConnectError(t('battles.questionsUnavailable'));
      return;
    }
    setLocal({
      ...initialLocal,
      phase: 'live',
      currentTurn: 'you',
      question: q,
      questionId: q.id,
      deadline: Date.now() + 30_000,
    });
    setCountdown(30);
  }, [nextCpuQuestion, t]);

  const finishLocal = useCallback(
    (reason: 'wrong' | 'timeout' | 'correct-top'): void => {
      setLocal((s) => {
        const winPoints = pointsForWin(s.ladderIndex);
        const lossPoints = pointsForLoss(s.ladderIndex);
        const won = reason === 'correct-top';
        return {
          ...s,
          phase: 'finished',
          deadline: null,
          result: {
            winner: won ? 'Você' : 'Oponente',
            reason,
            winPoints,
            lossPoints,
          },
        };
      });
      void refreshUser();
    },
    [refreshUser],
  );

  const answerLocal = useCallback(
    (choice: number) => {
      setLocal((s) => {
        if (s.phase !== 'live' || s.question === null) return s;
        if (s.hidden.includes(choice)) return s;
        const q = s.question;
        const isCorrect = choice === q.correctIndex;

        if (!isCorrect) {
          finishLocal('wrong');
          return s;
        }
        // acertou → avança
        if (s.ladderIndex + 1 >= LADDER.length - 1) {
          finishLocal('correct-top');
          return { ...s, ladderIndex: LADDER.length - 1 };
        }
        const nextIndex = s.ladderIndex + 1;
        const nextQ = nextCpuQuestion(q.id);
        return {
          ...s,
          ladderIndex: nextIndex,
          currentTurn: 'bot',
          question: nextQ ?? q,
          questionId: nextQ ? nextQ.id : q.id,
          hidden: [],
          deadline: Date.now() + 30_000,
        };
      });
      setCountdown(30);
    },
    [finishLocal, nextCpuQuestion],
  );

  // turno do bot (CPU) — responde sozinho após um "pensar"
  useEffect(() => {
    if (!isCpu || local.phase !== 'live' || local.currentTurn !== 'bot') return;

    const delay = 2200 + Math.random() * 2200;
    const t = window.setTimeout(() => {
      setLocal((s) => {
        if (s.phase !== 'live' || s.currentTurn !== 'bot' || s.question === null)
          return s;
        const q = s.question;
        const correctChance = botAnswerChance(s.ladderIndex);
        const willCorrect = Math.random() < correctChance;

        if (!willCorrect) {
          // bot erra → VOCÊ vence
          const winPoints = pointsForWin(s.ladderIndex);
          const lossPoints = pointsForLoss(s.ladderIndex);
          return {
            ...s,
            phase: 'finished',
            deadline: null,
            result: { winner: 'Você', reason: 'wrong', winPoints, lossPoints },
          };
        }

        // bot acertou → avança a escada
        const nextIndex = s.ladderIndex + 1;
        if (nextIndex >= LADDER.length - 1) {
          // bot chegou ao topo → você perde
          const winPoints = pointsForWin(s.ladderIndex);
          const lossPoints = pointsForLoss(s.ladderIndex);
          return {
            ...s,
            phase: 'finished',
            deadline: null,
            result: {
              winner: 'CPU',
              reason: 'correct-top',
              winPoints,
              lossPoints,
            },
          };
        }
        const nextQ = pickLocalBattleQuestion(s.questionId);
        return {
          ...s,
          ladderIndex: nextIndex,
          currentTurn: 'you',
          question: nextQ ?? q,
          questionId: nextQ ? nextQ.id : q.id,
          hidden: [],
          deadline: Date.now() + 30_000,
        };
      });
      void refreshUser();
    }, delay);

    return () => window.clearTimeout(t);
  }, [isCpu, local.phase, local.currentTurn, local.ladderIndex, local.questionId, local.question, refreshUser]);

  // ---------------------------------------------------------------
  // MODO AO VIVO (servidor)
  // ---------------------------------------------------------------

  useEffect(() => {
    if (isCpu) {
      startCpu();
      return;
    }

    let alive = true;
    setRemote(null);
    setConnectError(null);

    const sync = async () => {
      try {
        const state = await battlesApi.getRoom(code.toUpperCase());
        if (!alive) return;
        setRemote(state);
        if (state.status === 'waiting' && state.host?.id === user?.id) {
          // host criou; aguarda oponente (polling leve)
        }
      } catch {
        if (alive) setConnectError(t('battles.connectError'));
      }
    };

    void sync();
    const poll = window.setInterval(() => {
      void sync();
    }, 3000);
    return () => {
      alive = false;
      window.clearInterval(poll);
    };
  }, [isCpu, code, user, startCpu, t]);

  // countdown para o modo ao vivo (derivado do deadline do servidor)
  useEffect(() => {
    if (isCpu || !remote?.answerDeadline || remote.status !== 'live') return;
    const target = new Date(remote.answerDeadline).getTime();
    const tick = (): void => {
      setCountdown(Math.max(0, Math.ceil((target - Date.now()) / 1000)));
    };
    tick();
    const t = window.setInterval(tick, 500);
    timers.current.push(t);
    return () => {
      window.clearInterval(t);
      clearTimers();
    };
  }, [isCpu, remote, clearTimers]);

  // countdown para o modo CPU
  useEffect(() => {
    if (!isCpu || local.phase !== 'live' || !local.deadline) return;
    const target = local.deadline;
    const tick = (): void => {
      const remain = Math.max(0, Math.ceil((target - Date.now()) / 1000));
      setCountdown(remain);
      if (remain <= 0) {
        // timeout → sua vez? você é eliminado
        if (local.currentTurn === 'you') {
          finishLocal('timeout');
        }
      }
    };
    tick();
    const t = window.setInterval(tick, 500);
    timers.current.push(t);
    return () => {
      window.clearInterval(t);
      clearTimers();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isCpu, local.phase, local.deadline, local.currentTurn, clearTimers]);

  // ---------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------

  const state: {
    phase: Phase;
    ladderIndex: number;
    currentTurn: string;
    question: { text: string; options: string[]; hidden: number[]; id: string } | null;
    result: {
      winner: string;
      reason: string;
      winPoints: number;
      lossPoints: number;
    } | null;
    yourTurn: boolean;
    isCpu: boolean;
  } = useMemo(() => {
    if (isCpu) {
      return {
        phase: local.phase,
        ladderIndex: local.ladderIndex,
        currentTurn: local.currentTurn,
        question: local.question
          ? {
              text: local.question.question,
              options: local.question.options,
              hidden: local.hidden,
              id: local.question.id,
            }
          : null,
        result: local.result,
        yourTurn: local.currentTurn === 'you' && local.phase === 'live',
        isCpu: true,
      };
    }
    if (!remote) {
      return {
        phase: 'waiting' as Phase,
        ladderIndex: 0,
        currentTurn: 'host',
        question: null,
        result: null,
        yourTurn: false,
        isCpu: false,
      };
    }
    return {
      phase: remote.status,
      ladderIndex: remote.ladderIndex,
      currentTurn: remote.currentTurn,
      question: remote.question
        ? {
            text: remote.question.text,
            options: remote.question.options,
            hidden: remote.question.hidden,
            id: remote.question.id,
          }
        : null,
      result: remote.result
        ? {
            winner: remote.result.winnerId ? 'Vencedor da partida' : '—',
            reason: remote.result.reason,
            winPoints: remote.result.pointsAwarded,
            lossPoints: remote.result.consolationPoints,
          }
        : null,
      yourTurn:
        remote.status === 'live' &&
        user !== null &&
        (remote.currentTurn === 'host'
          ? remote.host?.id === user.id
          : remote.challenger?.id === user.id),
      isCpu: false,
    };
  }, [isCpu, local, remote, user]);

  const yourAnswer = async (choice: number): Promise<void> => {
    if (!state.yourTurn || !state.question) return;
    if (state.isCpu) {
      answerLocal(choice);
      return;
    }
    setSelected(choice);
    try {
      const updated = await battlesApi.answer(code.toUpperCase(), choice);
      setRemote(updated);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Falha ao responder.');
    }
    setSelected(null);
  };

  const useFifty = (): void => {
    if (state.isCpu) {
      setLocal((s) => {
        if (s.fiftyUsed || s.question === null) return s;
        const wrong = [0, 1, 2, 3].filter((i) => i !== s.question!.correctIndex);
        wrong.sort(() => Math.random() - 0.5);
        return { ...s, hidden: wrong.slice(0, 2), fiftyUsed: true };
      });
    }
    // ao vivo: via REST (o servidor mantém a verdade)
    if (!state.isCpu) {
      void battlesApi.lifeline(code.toUpperCase(), 'fifty').then(setRemote).catch(() => {});
    }
  };

  const useSkip = (): void => {
    if (state.isCpu) {
      setLocal((s) => {
        if (s.skipUsed || s.ladderIndex >= LADDER.length - 2) return s;
        const nextIndex = s.ladderIndex + 1;
        const q = pickLocalBattleQuestion(s.questionId);
        return {
          ...s,
          ladderIndex: nextIndex,
          skipUsed: true,
          currentTurn: 'bot',
          question: q ?? s.question,
          questionId: q ? q.id : s.questionId,
          deadline: Date.now() + 30_000,
        };
      });
    }
    if (!state.isCpu) {
      void battlesApi.lifeline(code.toUpperCase(), 'skip').then(setRemote).catch(() => {});
    }
  };

  // -----------------------------------------------------------------

  return (
    <div className="fade-in">
      <Link
        to="/battles"
        className="mb-6 inline-flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400 transition-colors hover:text-zinc-900 dark:hover:text-white"
      >
        <GiReturnArrow size={16} />
        {t('battles.backLobby')}
      </Link>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">
            {state.isCpu ? (
              <>
                <GiRobotGolem size={22} className="mr-2 inline text-cyan-400" />
                {t('battles.vsCpuTitle')}
              </>
            ) : (
              <>
                <GiDuel className="mr-2 inline text-blue-400" size={22} />
                {t('battles.room')} {code.toUpperCase()}
              </>
            )}
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            {state.phase === 'waiting' && t('battles.waiting')}
            {state.phase === 'live' &&
              (state.yourTurn
                ? t('battles.yourTurn')
                : state.isCpu
                  ? t('battles.botThinking')
                  : t('battles.waitOpponent'))}
            {state.phase === 'finished' && t('battles.finished')}
          </p>
        </div>
        <span className="rounded-full bg-zinc-200 dark:bg-zinc-800 px-4 py-1.5 text-sm font-semibold text-cyan-300">
          {LADDER[state.ladderIndex] ? formatPrize(LADDER[state.ladderIndex]) : ''}
        </span>
      </div>

      {connectError && (
        <div className="mb-6 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-300">
          {connectError}{' '}
          <button
            type="button"
            onClick={() => navigate('/battles/room/CPU?cpu=1')}
            className="font-semibold underline underline-offset-4"
          >
            {t('battles.playVsCpu')}
          </button>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[200px_1fr]">
        {/* Escada (ladder) */}
        <aside aria-label={t('battles.ladderAria')}>
          <ol
            className={`grid gap-1.5 ${
              state.phase === 'finished' ? 'opacity-60' : ''
            } flex-col-reverse max-h-[480px] overflow-y-auto pr-1`}
          >
            {state.isCpu
              ? LADDER.map((prize, i) => {
                  const active = i === state.ladderIndex && state.phase !== 'finished';
                  const passed = i < state.ladderIndex || state.phase === 'finished';
                  return (
                    <li
                      key={i}
                      className={`flex items-center justify-between rounded-lg border px-3 py-2 text-sm transition-colors ${
                        active
                          ? 'border-blue-500 bg-blue-500/10 text-blue-300'
                          : passed
                            ? 'border-zinc-300 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-emerald-400'
                            : 'border-zinc-300 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-500 dark:text-zinc-500'
                      } ${i === CHECKPOINT_INDEX ? 'border-yellow-500/60' : ''}`}
                    >
                      <span className="font-mono">{formatPrize(prize)}</span>
                      {i === CHECKPOINT_INDEX && (
                        <span className="text-[10px] uppercase text-yellow-500">checkpoint</span>
                      )}
                      {active && <span className="text-[10px] font-bold">←</span>}
                    </li>
                  );
                })
              : []}
          </ol>
        </aside>

        {/* Mesa de jogo */}
        <section>
          {state.phase === 'waiting' && !state.isCpu && (
            <div className="rounded-2xl border border-zinc-300 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900/70 p-10 text-center">
              <p className="text-lg text-zinc-700 dark:text-zinc-300">
                {t('battles.shareCode')}{' '}
                <span className="rounded-lg bg-zinc-50 dark:bg-zinc-950 px-3 py-1 font-mono text-xl text-cyan-300">
                  {code.toUpperCase()}
                </span>{' '}
                {t('battles.shareCode2')}
              </p>
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard
                    ?.writeText(code.toUpperCase())
                    .then(() => toast.success(t('battles.codeCopied')))
                    .catch(() => {});
                }}
                className="mt-5 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2.5 font-semibold text-zinc-900 dark:text-white transition-opacity hover:opacity-90"
              >
                {t('battles.copyCode')}
              </button>
            </div>
          )}

          {state.phase === 'live' && state.question && (
            <div className="rounded-2xl border border-zinc-300 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900/70 p-6">
              <div className="mb-4 flex items-center justify-between">
                <div
                  role="timer"
                  aria-label={`${countdown} ${t('battles.secondsLeft')}`}
                  className={`flex h-12 w-12 items-center justify-center rounded-full border-4 text-lg font-bold ${
                    countdown <= 5 ? 'border-red-500 text-red-400' : 'border-cyan-500 text-cyan-400'
                  }`}
                >
                  {countdown}
                </div>
                <span className="text-sm text-zinc-600 dark:text-zinc-400">
                  {t('battles.stepOf', { current: state.ladderIndex + 1, total: LADDER.length })}
                </span>
              </div>

              <p className="mb-4 text-xl font-semibold text-zinc-900 dark:text-white">{state.question.text}</p>

              <div className="grid gap-3">
                {state.question.options.map((opt, i) => {
                  const hiddenOpt = state.question?.hidden.includes(i);
                  const disabled =
                    !state.yourTurn ||
                    hiddenOpt ||
                    (state.isCpu && local.currentTurn !== 'you');
                  let cls =
                    'border-zinc-400 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-zinc-800 dark:text-zinc-200 hover:border-blue-500/60';
                  if (selected === i) cls = 'border-blue-500 bg-blue-500/10 text-zinc-900 dark:text-white';
                  if (hiddenOpt) {
                    cls = 'border-zinc-300 dark:border-zinc-900 bg-zinc-50 dark:bg-zinc-950 text-zinc-500 dark:text-zinc-700 line-through';
                  }
                  return (
                    <button
                      key={i}
                      type="button"
                      disabled={disabled || hiddenOpt}
                      onClick={() => void yourAnswer(i)}
                      className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-all disabled:cursor-not-allowed disabled:opacity-50 ${cls}`}
                    >
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-200 dark:bg-zinc-800 text-sm font-bold">
                        {String.fromCharCode(65 + i)}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              {/* vidas */}
              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={useFifty}
                  disabled={!state.yourTurn || (state.isCpu ? local.fiftyUsed : remote?.fiftyFiftyUsed[remote?.currentTurn ?? 'host'])}
                  className="inline-flex items-center gap-2 rounded-lg border border-zinc-400 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-4 py-2 text-sm font-semibold text-zinc-800 dark:text-zinc-200 transition-colors hover:bg-zinc-200 dark:hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <GiFlashGrenade size={16} className="text-cyan-400" />
                  50:50
                </button>
                <button
                  type="button"
                  onClick={useSkip}
                  disabled={!state.yourTurn || (state.isCpu ? local.skipUsed : false)}
                  className="inline-flex items-center gap-2 rounded-lg border border-zinc-400 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-4 py-2 text-sm font-semibold text-zinc-800 dark:text-zinc-200 transition-colors hover:bg-zinc-200 dark:hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <GiFire size={16} className="text-yellow-400" />
                  {t('battles.skip')}
                </button>
              </div>
            </div>
          )}

          {state.phase === 'finished' && state.result && (
            <div
              className={`rounded-2xl border p-10 text-center ${
                state.result.winner === 'Você'
                  ? 'border-emerald-500/50 bg-emerald-500/10'
                  : 'border-red-500/50 bg-red-500/10'
              }`}
            >
              {state.result.winner === 'Você' ? (
                <GiTrophy size={64} className="mx-auto mb-4 text-yellow-400" />
              ) : (
                <GiSkullMask size={64} className="mx-auto mb-4 text-red-400" />
              )}
              <h2 className="text-3xl font-bold text-zinc-900 dark:text-white">
                {state.result.winner === 'Você' ? t('battles.youWon') : t('battles.youLost')}
              </h2>
              <p className="mt-2 text-zinc-600 dark:text-zinc-400">
                {state.result.reason === 'correct-top'
                  ? t('battles.reasonTop')
                  : state.result.reason === 'timeout'
                    ? t('battles.reasonTimeout')
                    : t('battles.reasonWrong')}
              </p>

              <div className="mt-6 flex justify-center gap-8">
                <div>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">{t('battles.winnerPrize')}</p>
                  <p className="text-2xl font-bold text-cyan-300">
                    +{state.result.winPoints} {t('nav.points')}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">{t('battles.loserConsolation')}</p>
                  <p className="text-2xl font-bold text-zinc-700 dark:text-zinc-300">
                    +{state.result.lossPoints} {t('nav.points')}
                  </p>
                </div>
              </div>

              <div className="mt-8 flex justify-center gap-3">
                {state.isCpu ? (
                  <button
                    type="button"
                    onClick={() => {
                      setLocal(initialLocal);
                      startCpu();
                    }}
                    className="rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2.5 font-semibold text-zinc-900 dark:text-white transition-opacity hover:opacity-90"
                  >
                    {t('battles.rematch')}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => void battlesApi.createRoom().then((c) => navigate(`/battles/room/${c}`))}
                    className="rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2.5 font-semibold text-zinc-900 dark:text-white transition-opacity hover:opacity-90"
                  >
                    {t('battles.newRoom')}
                  </button>
                )}
                <Link
                  to="/ranking"
                  className="rounded-lg border border-zinc-400 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-5 py-2.5 font-semibold text-zinc-800 dark:text-zinc-200 transition-colors hover:bg-zinc-200 dark:hover:bg-zinc-800"
                >
                  {t('battles.viewRanking')}
                </Link>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
