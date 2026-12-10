import { User } from '../models/User.js';
import { env } from '../config/env.js';
import { publicProfile } from './auth.service.js';

export interface LeaderboardEntry {
  rank: number;
  user: ReturnType<typeof publicProfile>;
}

export interface LeaderboardView {
  season: string;
  entries: LeaderboardEntry[];
  you?: { rank: number } | null;
}

/**
 * Top N da estação atual por `points` (agregação leve e ao vivo).
 */
export async function topOfSeason(limit = 100, viewerId?: string) {
  const entries = await User.find({
    // só usuários com algum progresso aparecem no pódio
    points: { $gt: 0 },
  })
    .sort({ points: -1 })
    .limit(limit)
    .lean();

  const mapped: LeaderboardEntry[] = entries.map((u, i) => ({
    rank: i + 1,
    user: publicProfile(u),
  }));

  let you: { rank: number } | null = null;
  if (viewerId) {
    const idx = mapped.findIndex((e) => e.user.id === viewerId);
    if (idx !== -1) {
      you = { rank: idx + 1 };
    } else {
      // posição exata para quem está fora do top
      const rank =
        (await User.countDocuments({ points: { $gt: 0 } })) + 1;
      you = { rank };
    }
  }

  return {
    season: env.seasonCode,
    entries: mapped,
    you,
  } satisfies LeaderboardView;
}

export interface SeasonInfo {
  code: string;
  start: string;
  end: string;
}

export function currentSeason(): SeasonInfo {
  return {
    code: env.seasonCode,
    start: env.seasonStart,
    end: env.seasonEnd,
  };
}
