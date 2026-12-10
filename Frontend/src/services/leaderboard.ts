import { http } from './http';
import type { LeaderboardView, PublicUser } from '../types';

export const leaderboardApi = {
  top: (limit = 50) =>
    http.get<LeaderboardView>(`/api/v1/leaderboard/top?limit=${limit}`),

  season: () =>
    http.get<{ code: string; start: string; end: string }>('/api/v1/leaderboard/season'),
};

/**
 * Ranking demo — usado quando o backend está offline, para o site
 * mostrar dados sem depender do Mongo. Os usuários espelham o seed
 * (player_a..player_d + admin).
 */
export const DEMO_LEADERBOARD: LeaderboardView = {
  season: '2026-S1',
  entries: [
    {
      rank: 1,
      user: demoUser({
        id: 'demo-admin',
        username: 'admin',
        displayName: 'Admin Games-Hub',
        points: 5000,
        xp: 5000,
        level: 11,
        battlesWon: 42,
        battlesLost: 3,
        currentStreak: 7,
        badges: [
          { code: 'first-win', name: 'Primeira Vitória', earnedAt: '2026-12-01' },
          { code: 'streak-5', name: 'Sequência de 5', earnedAt: '2026-12-08' },
          { code: 'quiz-100', name: '100 Quizzes', earnedAt: '2026-12-09' },
        ],
      }),
    },
    {
      rank: 2,
      user: demoUser({
        id: 'demo-a',
        username: 'player_a',
        displayName: 'Aragosta Gamer',
        points: 1250,
        xp: 1250,
        level: 3,
        battlesWon: 8,
        battlesLost: 5,
        currentStreak: 2,
      }),
    },
    {
      rank: 3,
      user: demoUser({
        id: 'demo-b',
        username: 'player_b',
        displayName: 'Bruxa dos Games',
        points: 980,
        xp: 980,
        level: 3,
        battlesWon: 6,
        battlesLost: 4,
        currentStreak: 0,
      }),
    },
    {
      rank: 4,
      user: demoUser({
        id: 'demo-c',
        username: 'player_c',
        displayName: 'Colecionador de XP',
        points: 320,
        xp: 320,
        level: 2,
        battlesWon: 2,
        battlesLost: 4,
        currentStreak: 1,
      }),
    },
    {
      rank: 5,
      user: demoUser({
        id: 'demo-d',
        username: 'player_d',
        displayName: 'Dedicated Dev',
        points: 75,
        xp: 75,
        level: 1,
        battlesWon: 0,
        battlesLost: 1,
        currentStreak: 0,
      }),
    },
  ],
  you: null,
};

type DemoOverrides = Partial<
  Pick<
    PublicUser,
    | 'id'
    | 'username'
    | 'displayName'
    | 'points'
    | 'xp'
    | 'level'
    | 'battlesWon'
    | 'battlesLost'
    | 'currentStreak'
    | 'badges'
  >
>;

function demoUser(o: DemoOverrides): PublicUser {
  return {
    id: o.id ?? 'demo',
    username: o.username ?? 'demo',
    displayName: o.displayName ?? 'Demo',
    role: 'user',
    avatarUrl: null,
    points: o.points ?? 0,
    xp: o.xp ?? 0,
    level: o.level ?? 1,
    currentStreak: o.currentStreak ?? 0,
    bestStreak: o.currentStreak ?? 0,
    badges: o.badges ?? [],
    quizzesCompleted: 0,
    battlesWon: o.battlesWon ?? 0,
    battlesLost: o.battlesLost ?? 0,
    createdAt: '2026-12-01T00:00:00.000Z',
  };
}
