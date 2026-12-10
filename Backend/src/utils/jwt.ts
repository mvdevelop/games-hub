import jwt from 'jsonwebtoken';
import { createHash } from 'node:crypto';
import { env } from '../config/env.js';

export interface AccessTokenPayload {
  sub: string; // userId
  username: string;
  role: string;
}

export function signAccessToken(user: {
  id: string;
  username: string;
  role: string;
}): string {
  const payload: AccessTokenPayload = {
    sub: user.id,
    username: user.username,
    role: user.role,
  };
  return jwt.sign(payload, env.jwtAccessSecret, {
    expiresIn: env.accessTtlMinutes * 60,
  });
}

export function signRefreshToken(userId: string): string {
  return jwt.sign({ sub: userId, type: 'refresh' }, env.jwtRefreshSecret, {
    expiresIn: env.refreshTtlDays * 24 * 60 * 60,
  });
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  const decoded = jwt.verify(token, env.jwtAccessSecret);
  if (typeof decoded === 'string' || !('sub' in decoded)) {
    throw new Error('token de acesso inválido');
  }
  return decoded as AccessTokenPayload;
}

export function verifyRefreshToken(token: string): string {
  const decoded = jwt.verify(token, env.jwtRefreshSecret);
  if (typeof decoded === 'string' || !('sub' in decoded)) {
    throw new Error('token de refresh inválido');
  }
  return (decoded as { sub: string }).sub;
}

/** Hash de refresh token armazenado no DB (nunca guardamos o token puro). */
export function hashRefreshToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}
