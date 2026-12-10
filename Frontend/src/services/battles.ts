import { http } from './http';
import { LOCAL_QUIZ, type LocalQuestion } from './quiz';
import type { BattleRoomState } from '../types';

// ---------------------------------------------------------------------------
// API do servidor (batalha ao vivo via REST; o fluxo ao vivo usa /ws)
// ---------------------------------------------------------------------------

export const battlesApi = {
  createRoom: () =>
    http.post<{ code: string }>('/api/v1/battles/rooms').then((r) => r.data.code),

  joinRoom: (code: string) =>
    http.post<{ code: string }>('/api/v1/battles/join', { code}).then((r) => r.data.code),

  getRoom: (code: string) =>
    http.get<BattleRoomState>(`/api/v1/battles/rooms/${code}`).then((r) => r.data),

  answer: (code: string, optionIndex: number) =>
    http
      .post<BattleRoomState>(`/api/v1/battles/rooms/${code}/answer`, { optionIndex })
      .then((r) => r.data),

  lifeline: (code: string, type: 'fifty' | 'skip') =>
    http
      .post<BattleRoomState>(`/api/v1/battles/rooms/${code}/lifeline`, { type })
      .then((r) => r.data),

  leave: (code: string) =>
    http.post<BattleRoomState>(`/api/v1/battles/rooms/${code}/leave`).then((r) => r.data),

  quickMatch: () =>
    http.get<{ code: string | null }>('/api/v1/battles/match').then((r) => r.data.code),

  leaderboard: (limit = 10) =>
    http
      .get<{
        entries: {
          code: string;
          finishedAt: string | null;
          reason: string | null;
          pointsAwarded: number;
          consolationPoints: number;
          winner: { username: string; points: number; level: number } | null;
          loser: { username: string; points: number; level: number } | null;
        }[];
      }>(`/api/v1/battles/leaderboard?limit=${limit}`)
      .then((r) => r.data.entries),
};

// ---------------------------------------------------------------------------
// Escada "Show do Milhão" (espelha o backend — mesma fonte de verdade)
// ---------------------------------------------------------------------------

export const LADDER = [
  1_000, 2_000, 3_000, 5_000, 10_000, 20_000, 30_000, 50_000,
  100_000, 200_000, 300_000, 400_000, 500_000, 750_000, 1_000_000,
];

export const CHECKPOINT_INDEX = 8;

export function pointsForWin(index: number): number {
  return Math.round(LADDER[index] / 1000) + 500;
}

export function pointsForLoss(farthest: number): number {
  return farthest >= CHECKPOINT_INDEX ? 250 : 50;
}

export function formatPrize(v: number): string {
  return v.toLocaleString('pt-BR');
}

// ---------------------------------------------------------------------------
// Bot local — oposta offline quando o servidor não está disponível
// (o site continua jogável em dev sem Mongo: você joga contra a CPU)
// ---------------------------------------------------------------------------

export interface LocalBattleQuestion extends LocalQuestion {
  explanation?: string;
}

export function pickLocalBattleQuestion(excludeId: string | null): LocalBattleQuestion | null {
  const pool = LOCAL_QUIZ.filter((q) => q.correctIndex >= 0 && q.id !== excludeId);
  if (pool.length === 0) return null;
  return pool[Math.floor(Math.random() * pool.length)];
}

/**
 * Simula a resposta do bot (usado no modo offline).
 * O acerto segue ~60% até o checkpoint e ~45% depois —
 * mantém a partida competitiva sem ser trivial.
 */
export function botAnswerChance(ladderIndex: number): number {
  return ladderIndex < CHECKPOINT_INDEX ? 0.6 : 0.45;
}
