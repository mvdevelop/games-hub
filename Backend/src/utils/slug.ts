/**
 * Gera slug seguro para URLs (pt-BR friendly).
 */
export function slugify(input: string): string {
  return input
    .normalize('NFD')
    // remove marcadores de acentos (U+0300–U+036F)
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}

/**
 * Gera código único de sala de batalha (6 chars, sem caracteres ambíguos).
 */
export function generateRoomCode(rng: () => number = Math.random): string {
  const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i += 1) {
    code += alphabet[Math.floor(rng() * alphabet.length)];
  }
  return code;
}
