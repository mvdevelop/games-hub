import { User } from '../models/User.js';
import { hashPassword, verifyPassword } from '../utils/password.js';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  hashRefreshToken,
} from '../utils/jwt.js';
import {
  badRequest,
  conflict,
  notFound,
  unauthorized,
} from '../utils/apiError.js';
import type { Badge, UserDocument } from '../models/User.js';

const MAX_ACTIVE_REFRESH_TOKENS = 3;

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

/**
 * Fonte do perfil público — aceita tanto o doc hydrated quanto o resultado
 * de `.lean()` (mesmo shape, menos métodos).
 */
export interface PublicProfileInput {
  _id: { toString(): string };
  username: string;
  displayName: string;
  role: string;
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
  createdAt: Date;
}

/**
 * Retorna o "profile público" de um usuário (sem campos sensíveis).
 */
export function publicProfile(user: PublicProfileInput) {
  return {
    id: user._id.toString(),
    username: user.username,
    displayName: user.displayName,
    role: user.role,
    avatarUrl: user.avatarUrl,
    points: user.points,
    xp: user.xp,
    level: user.level,
    currentStreak: user.currentStreak,
    bestStreak: user.bestStreak,
    badges: user.badges,
    quizzesCompleted: user.quizzesCompleted,
    battlesWon: user.battlesWon,
    battlesLost: user.battlesLost,
    createdAt: user.createdAt,
  };
}

function issueTokens(user: UserDocument): Promise<AuthTokens> {
  const accessToken = signAccessToken({
    id: user._id.toString(),
    username: user.username,
    role: user.role,
  });
  const refreshToken = signRefreshToken(user._id.toString());
  return Promise.resolve({ accessToken, refreshToken });
}

/**
 * Armazena o hash do refresh token (máx. N ativos, rotacionando).
 */
async function storeRefreshToken(user: UserDocument, token: string): Promise<void> {
  user.refreshTokens.push({
    tokenHash: hashRefreshToken(token),
    createdAt: new Date(),
  });
  // mantém apenas os N mais recentes
  if (user.refreshTokens.length > MAX_ACTIVE_REFRESH_TOKENS) {
    user.refreshTokens.splice(0, user.refreshTokens.length - MAX_ACTIVE_REFRESH_TOKENS);
  }
  user.lastActiveAt = new Date();
  await user.save();
}

export async function register(input: {
  username: string;
  displayName?: string;
  email: string;
  password: string;
}): Promise<{ user: ReturnType<typeof publicProfile>; tokens: AuthTokens }> {
  const username = input.username.toLowerCase().trim();
  const email = input.email.toLowerCase().trim();

  if (username.length < 3 || username.length > 30) {
    throw badRequest('Username deve ter entre 3 e 30 caracteres.');
  }
  if (!/^[a-z0-9_]+$/.test(username)) {
    throw badRequest('Username só pode conter letras minúsculas, números e _ .');
  }
  if (input.password.length < 8) {
    throw badRequest('Senha deve ter ao menos 8 caracteres.');
  }

  const existing = await User.findOne({
    $or: [{ username }, { email }],
  }).lean();
  if (existing) {
    throw conflict('Username ou e-mail já em uso.');
  }

  const passwordHash = await hashPassword(input.password);
  const user = await User.create({
    username,
    displayName: input.displayName?.trim() || username,
    email,
    passwordHash,
  });

  const tokens = await issueTokens(user);
  await storeRefreshToken(user, tokens.refreshToken);

  return { user: publicProfile(user), tokens };
}

export async function login(input: {
  email: string;
  password: string;
}): Promise<{ user: ReturnType<typeof publicProfile>; tokens: AuthTokens }> {
  const user = await User.findOne({ email: input.email.toLowerCase().trim() }).select(
    '+passwordHash',
  );

  if (!user || !user.passwordHash) {
    throw unauthorized('Credenciais inválidas.');
  }

  const ok = await verifyPassword(input.password, user.passwordHash);
  if (!ok) {
    throw unauthorized('Credenciais inválidas.');
  }

  const tokens = await issueTokens(user);
  await storeRefreshToken(user, tokens.refreshToken);

  return { user: publicProfile(user), tokens };
}

/**
 * Rotaciona o refresh token: invalida o antigo e emite novo par.
 */
export async function refresh(refreshToken: string): Promise<{
  user: ReturnType<typeof publicProfile>;
  tokens: AuthTokens;
}> {
  let userId: string;
  try {
    userId = verifyRefreshToken(refreshToken);
  } catch {
    throw unauthorized('Refresh token inválido ou expirado.');
  }

  const user = await User.findById(userId);
  if (!user) throw notFound('Usuário não encontrado.');

  const incomingHash = hashRefreshToken(refreshToken);
  const index = user.refreshTokens.findIndex((t) => t.tokenHash === incomingHash);
  if (index === -1) {
    throw unauthorized('Refresh token revogado.');
  }

  // rotaciona: remove o usado e emite novo
  user.refreshTokens.splice(index, 1);
  const tokens = await issueTokens(user);
  await storeRefreshToken(user, tokens.refreshToken);

  return { user: publicProfile(user), tokens };
}

export async function logout(refreshToken: string): Promise<void> {
  let userId: string;
  try {
    userId = verifyRefreshToken(refreshToken);
  } catch {
    // token já inválido — logout idempotente
    return;
  }
  const user = await User.findById(userId);
  if (!user) return;

  const incomingHash = hashRefreshToken(refreshToken);
  user.refreshTokens = user.refreshTokens.filter((t) => t.tokenHash !== incomingHash);
  await user.save();
}

export async function me(userId: string) {
  const user = await User.findById(userId);
  if (!user) throw notFound('Usuário não encontrado.');
  return publicProfile(user);
}
