/**
 * Tipos centralizados do Games-Hub.
 */

// =============================================================================
// API genérica
// =============================================================================

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pages: number;
}

export interface ApiErrorResponse {
  error: string;
  message: string;
}

// =============================================================================
// Usuário / Auth
// =============================================================================

export interface Badge {
  code: string;
  name: string;
  earnedAt: string;
}

export interface PublicUser {
  id: string;
  username: string;
  displayName: string;
  role: 'user' | 'admin';
  avatarUrl: string | null;
  points: number;
  xp: number;
  level: number;
  currentStreak: number;
  bestStreak: number;
  badges: Badge[];
  quizzesCompleted: number;
  battlesWon: number;
  battlesLost: number;
  createdAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

// =============================================================================
// Notícias
// =============================================================================

export interface NewsItem {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  imageUrl: string | null;
  category: string;
  tags: string[];
  featured: boolean;
  publishedAt: string;
  views: number;
  author: PublicUser | { id: string; username: string; displayName: string };
}

export interface NewsDetail extends NewsItem {
  body: string;
  related?: Pick<NewsItem, 'id' | 'title' | 'slug' | 'excerpt' | 'imageUrl' | 'publishedAt'>[];
}

// =============================================================================
// Games
// =============================================================================

export interface GameItem {
  id: string;
  title: string;
  slug: string;
  description: string;
  story: string;
  posterUrl: string | null;
  coverUrl: string | null;
  genres: string[];
  platforms: string[];
  releaseDate: string;
  developer: string;
  publisher: string;
  averageScore: number;
  reviewsCount: number;
}

export interface ReviewItem {
  id: string;
  rating: number;
  text: string;
  pros: string[];
  cons: string[];
  createdAt: string;
  author: { id: string; username: string; displayName: string };
}

// =============================================================================
// Detonados (walkthroughs)
// =============================================================================

export interface WalkthroughAssets {
  poster: string;
  cover: string;
  pdf: string;
  markdownPath: string;
}

export interface Walkthrough {
  id: string;
  slug: string;
  title: string;
  game: string;
  description: string;
  tags: string[];
  views: number;
  markdown: string;
  assets: WalkthroughAssets;
  author: { id: string; username: string; displayName: string };
  createdAt?: string;
}

/** Detalhe do detonado (markdown renderizado no client). */
export type WalkthroughDetail = Walkthrough;

// =============================================================================
// Fórum
// =============================================================================

export interface ForumCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
}

export interface ThreadItem {
  id: string;
  title: string;
  slug: string;
  body: string;
  tags: string[];
  upvotesCount: number;
  repliesCount: number;
  views: number;
  pinned: boolean;
  locked: boolean;
  lastReplyAt: string | null;
  createdAt?: string;
  author: { id: string; username: string; displayName: string };
  category?: ForumCategory | { id: string; name: string; slug: string };
}

export interface ReplyItem {
  id: string;
  body: string;
  upvotesCount: number;
  createdAt: string;
  author: { id: string; username: string; displayName: string };
}

// =============================================================================
// Quiz
// =============================================================================

export interface QuizQuestionView {
  id: string;
  category: string;
  difficulty: string;
  question: string;
  options: string[];
}

export interface QuizResult {
  correct: number;
  total: number;
  xp: number;
  streak: number;
  questions: {
    id: string;
    question: string;
    explanation: string;
    correctIndex: number;
    options: string[];
  }[];
}

// =============================================================================
// Batalhas ("Show do Milhão")
// =============================================================================

export interface BattlePlayer {
  id: string;
  username: string;
}

export interface BattleRoomState {
  code: string;
  status: 'waiting' | 'live' | 'finished';
  ladderIndex: number;
  ladder: number[];
  currentTurn: 'host' | 'challenger';
  host: BattlePlayer | null;
  challenger: BattlePlayer | null;
  question: {
    id: string;
    text: string;
    options: string[];
    hidden: number[];
  } | null;
  fiftyFiftyUsed: { host: boolean; challenger: boolean };
  answerDeadline: string | null;
  questionTimeSeconds: number;
  result: {
    winnerId: string | null;
    loserId: string | null;
    pointsAwarded: number;
    consolationPoints: number;
    reason: string;
  } | null;
}

// =============================================================================
// Leaderboard
// =============================================================================

export interface LeaderboardEntry {
  rank: number;
  user: PublicUser;
}

export interface LeaderboardView {
  season: string;
  entries: LeaderboardEntry[];
  you: { rank: number } | null;
}

// =============================================================================
// Estado global
// =============================================================================

export interface AppState {
  theme: 'light' | 'dark';
  user: PublicUser | null;
}
