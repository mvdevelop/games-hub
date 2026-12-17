import 'dotenv/config';

/**
 * Configuração de ambiente validada (fail-fast para produção;
 * fallbacks de desenvolvimento para o resto).
 */
function required(name: string, fallback: string | undefined): string {
  const value = process.env[name] ?? fallback;
  if (value === undefined || value === '') {
    if (process.env.NODE_ENV === 'production') {
      throw new Error(`[env] Variável obrigatória ausente: ${name}`);
    }
    if (fallback === undefined) {
      throw new Error(`[env] Variável obrigatória ausente: ${name}`);
    }
    return '';
  }
  return value;
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 3000),
  mongodbUri: required('MONGODB_URI', 'mongodb://127.0.0.1:27017/games-hub'),

  jwtAccessSecret: required('JWT_ACCESS_SECRET', 'dev-access-secret'),
  jwtRefreshSecret: required('JWT_REFRESH_SECRET', 'dev-refresh-secret'),
  accessTtlMinutes: Number(process.env.ACCESS_TTL_MINUTES ?? 15),
  refreshTtlDays: Number(process.env.REFRESH_TTL_DAYS ?? 7),

  /** Origens CORS permitidas; vazio = permitir origem do request (dev) */
  corsOrigins: (process.env.CORS_ORIGINS ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),

  seasonCode: process.env.SEASON_CODE ?? '2026-S1',
  seasonStart: process.env.SEASON_START ?? '2026-12-01',
  seasonEnd: process.env.SEASON_END ?? '2027-02-28',

  mvpdbApiKey: process.env.MVPDB_API_KEY ?? '',
  igdbClientId: process.env.IGDB_CLIENT_ID ?? '',
  igdbAccessToken: process.env.IGDB_ACCESS_TOKEN ?? '',
  igdbApiUrl: process.env.IGDB_API_URL ?? 'https://api.igdb.com/v4',
} as const;
