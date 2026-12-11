import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { GiFire, GiLightBulb, GiTrophy, GiReturnArrow } from 'react-icons/gi';
import { quizApi, LOCAL_QUIZ, type LocalQuestion } from '../../services/quiz';
import { useAuth } from '../../contexts/AuthContext';
import type { QuizResult } from '../../types';

type Question = LocalQuestion;

const TIMER_SECONDS = 20;

export default function QuizPlay() {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const src = params.get('src') === 'api' ? 'api' : 'local';
  const cat = params.get('cat') ?? 'geral';
  const diff = params.get('diff') ?? 'easy';
  const { user, refreshUser } = useAuth();

  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [questionIds, setQuestionIds] = useState<string[]>([]);
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [timeLeft, setTimeLeft] = useState(TIMER_SECONDS);
  const [result, setResult] = useState<QuizResult | null>(null);
  const [loading, setLoading] = useState(true);

  // refs espelham estado mutável para handlers estáveis (evita closure stale)
  const questionsRef = useRef<Question[] | null>(null);
  const idxRef = useRef(0);
  const answersRef = useRef<Record<string, number>>({});
  const revealedRef = useRef(false);
  const finishedRef = useRef(false);

  useEffect(() => {
    questionsRef.current = questions;
  }, [questions]);
  useEffect(() => {
    revealedRef.current = revealed;
  }, [revealed]);

  // carrega as perguntas (API ou banco local)
  useEffect(() => {
    let alive = true;

    const applyLocal = () => {
      const pool = LOCAL_QUIZ.filter(
        (q) => cat === 'geral' || q.category === cat || q.difficulty === diff,
      );
      const picked = pool.length > 0 ? pool : LOCAL_QUIZ;
      const shuffled = [...picked].sort(() => Math.random() - 0.5);
      if (!alive) return;
      setQuestions(shuffled);
      setQuestionIds(shuffled.map((q) => q.id));
      setLoading(false);
    };

    const load = async () => {
      if (src === 'api') {
        try {
          const data = await quizApi.start({ category: cat, difficulty: diff, count: 10 });
          if (!alive) return;
          // a API não devolve o gabarito (segredo do servidor)
          const qz: Question[] = data.questions.map((q) => ({
            id: q.id,
            category: q.category,
            difficulty: q.difficulty,
            question: q.question,
            options: q.options,
            correctIndex: -1,
          }));
          setQuestions(qz);
          setQuestionIds(data.questionIds);
          setLoading(false);
        } catch {
          if (!alive) return;
          toast.warning(t('quiz.offlineToast'));
          applyLocal();
        }
      } else {
        applyLocal();
      }
    };

    void load();
    return () => {
      alive = false;
    };
  }, [src, cat, diff, t]);

  const finish = useCallback(async () => {
    const qs = questionsRef.current;
    if (!qs || finishedRef.current) return;
    finishedRef.current = true;

    const finalAnswers = answersRef.current;
    let res: QuizResult;

    if (src === 'api' && user) {
      try {
        res = await quizApi.submit({
          category: cat,
          difficulty: diff,
          answers: finalAnswers,
          questionIds,
        });
      } catch {
        res = scoreLocal(qs, finalAnswers);
      }
      void refreshUser(); // atualiza o chip de pontos da navbar
    } else {
      res = scoreLocal(qs, finalAnswers);
    }

    setResult(res);
  }, [src, user, cat, diff, questionIds, refreshUser]);

  const reveal = useCallback(
    (choice: number) => {
      const qs = questionsRef.current;
      if (!qs || qs.length === 0 || revealedRef.current || finishedRef.current) return;

      const i = idxRef.current;
      const q = qs[i];
      const alreadyAnswered = answersRef.current[q.id] !== undefined;
      if (alreadyAnswered) return;

      answersRef.current = { ...answersRef.current, [q.id]: choice };
      setSelected(choice);
      setRevealed(true);
      revealedRef.current = true;

      // feedback instantâneo (o gabarito só é conhecido em modo local/resultado)
      if (choice === -1) {
        toast.info(t('quiz.timeUp'));
      } else if (q.correctIndex >= 0) {
        if (choice === q.correctIndex) toast.success(t('quiz.correct'));
        else toast.error(`${t('quiz.answerWas')} ${q.options[q.correctIndex]}`);
      }

      const isLast = i + 1 >= qs.length;
      setTimeout(() => {
        setSelected(null);
        setRevealed(false);
        revealedRef.current = false;
        setTimeLeft(TIMER_SECONDS);

        if (isLast) {
          void finish();
        } else {
          idxRef.current = i + 1;
          setIdx(i + 1);
        }
      }, 1000);
    },
    [finish, t],
  );

  // timer por pergunta
  useEffect(() => {
    if (!questions || revealed || result) return;
    if (timeLeft <= 0) {
      const q = questions[idx];
      if (q && answersRef.current[q.id] === undefined) reveal(-1);
      return;
    }
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, revealed, questions, idx, reveal, result]);

  // atalho de teclado 1–4 (estável)
  const revealRef = useRef(reveal);
  useEffect(() => {
    revealRef.current = reveal;
  }, [reveal]);

  useEffect(() => {
    const handler = (e: KeyboardEvent): void => {
      const i = ['1', '2', '3', '4'].indexOf(e.key);
      if (i >= 0) revealRef.current(i);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  if (result) {
    const pct = Math.round((result.correct / Math.max(result.total, 1)) * 100);
    return (
      <div className="fade-in mx-auto max-w-xl text-center">
        <GiTrophy size={72} className="mx-auto mb-4 text-yellow-400" />
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">
          {result.correct} {t('quiz.of')} {result.total}
        </h1>
        <p className="mt-2 text-lg text-zinc-600 dark:text-zinc-400">
          {pct >= 80 ? t('quiz.resultExcellent') : pct >= 50 ? t('quiz.resultGood') : t('quiz.resultKeep')}
        </p>
        {src === 'local' && (
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-500">{t('quiz.offlineNote')}</p>
        )}
        <div className="mt-6 text-2xl font-bold text-blue-400">
          +{result.xp} {t('profile.xp')}
        </div>

        {/* revisão das perguntas (gabarito chega no submit/API ou banco local) */}
        {result.questions.length > 0 && (
          <div className="mt-8 space-y-2 text-left">
            {result.questions.map((q) => (
              <div key={q.id} className="rounded-lg border border-zinc-300 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/60 p-3">
                <p className="text-sm font-semibold text-zinc-900 dark:text-white">{q.question}</p>
                <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                  {t('quiz.answerLabel')}: {q.options[q.correctIndex] ?? '—'}
                  {q.explanation && <span className="mt-1 block text-zinc-500 dark:text-zinc-500">{q.explanation}</span>}
                </p>
              </div>
            ))}
          </div>
        )}

        <div className="mt-8 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => window.location.assign('/quiz')}
            className="rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2.5 font-semibold text-zinc-900 dark:text-white transition-opacity hover:opacity-90"
          >
            {t('quiz.playAgain')}
          </button>
          <Link
            to="/battles"
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-400 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-5 py-2.5 font-semibold text-zinc-800 dark:text-zinc-200 transition-colors hover:bg-zinc-200 dark:hover:bg-zinc-800"
          >
            <GiFire size={16} />
            {t('quiz.challenge')}
          </Link>
        </div>
      </div>
    );
  }

  if (loading || !questions || questions.length === 0) {
    return (
      <div className="flex items-center justify-center py-24" role="status" aria-label={t('quiz.loadingQuiz')}>
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-zinc-400 dark:border-zinc-700 border-t-blue-500" />
      </div>
    );
  }

  const question = questions[idx];

  return (
    <div className="fade-in mx-auto max-w-2xl">
      {/* progresso */}
      <div className="mb-6">
        <div className="mb-2 flex items-center justify-between text-sm text-zinc-600 dark:text-zinc-400">
          <span>
            {t('quiz.questionOf', { current: idx + 1, total: questions.length })}
          </span>
          <span className="capitalize">
            {cat} · {diff}
          </span>
        </div>
        <div
          className="h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800"
          role="progressbar"
          aria-valuenow={idx + 1}
          aria-valuemin={1}
          aria-valuemax={questions.length}
          aria-label={t('quiz.progress')}
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all duration-300"
            style={{ width: `${((idx + 1) / questions.length) * 100}%` }}
          />
        </div>
      </div>

      {/* timer + pergunta */}
      <div className="mb-4 flex items-center gap-4">
        <div
          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-4 text-xl font-bold ${
            timeLeft <= 5 ? 'border-red-500 text-red-400' : 'border-cyan-500 text-cyan-400'
          }`}
          role="timer"
          aria-label={`${timeLeft} ${t('quiz.secondsLeft')}`}
        >
          {timeLeft}
        </div>
        <p className="text-lg font-semibold text-zinc-900 dark:text-white">{question.question}</p>
      </div>

      {/* opções (A–D; atalhos 1–4) */}
      <div className="grid gap-3">
        {question.options.map((opt, i) => {
          let cls =
            'border-zinc-400 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-800 hover:border-blue-500/50';
          if (revealed) {
            if (question.correctIndex >= 0 && i === question.correctIndex) {
              cls = 'border-emerald-500 bg-emerald-900/40 text-emerald-200';
            } else if (i === selected) {
              cls = 'border-red-500 bg-red-900/40 text-red-200';
            } else {
              cls = 'border-zinc-300 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-500 dark:text-zinc-500';
            }
          }
          return (
            <button
              key={i}
              type="button"
              disabled={revealed}
              onClick={() => reveal(i)}
              className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 disabled:cursor-not-allowed ${cls}`}
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-200 dark:bg-zinc-800 text-sm font-bold">
                {String.fromCharCode(65 + i)}
              </span>
              <span>{opt}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-6 flex items-center justify-between">
        <Link to="/quiz" className="inline-flex items-center gap-1.5 text-sm text-zinc-600 dark:text-zinc-400 transition-colors hover:text-zinc-900 dark:hover:text-white">
          <GiReturnArrow size={14} />
          {t('quiz.abandon')}
        </Link>
        <div className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-500">
          <GiLightBulb size={14} />
          {t('quiz.shortcuts')}
        </div>
      </div>
    </div>
  );
}

/** Pontuação local (espelha as regras do backend: XP por dificuldade + bônus de conclusão). */
function scoreLocal(questions: Question[], answers: Record<string, number>): QuizResult {
  let correct = 0;
  for (const q of questions) {
    if (q.correctIndex >= 0 && answers[q.id] === q.correctIndex) correct += 1;
  }
  const total = questions.length;
  const difficulty = questions[0]?.difficulty ?? 'medium';
  const base = difficulty === 'hard' ? 20 : difficulty === 'medium' ? 10 : 5;
  const xp = correct * base + 10;
  return {
    correct,
    total,
    xp,
    streak: 0,
    questions: questions.map((q) => ({
      id: q.id,
      question: q.question,
      explanation: q.explanation ?? '',
      correctIndex: q.correctIndex,
      options: q.options,
    })),
  };
}
