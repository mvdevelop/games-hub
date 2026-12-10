/**
 * Regras PURAS de pontuação de batalhas ("Show do Milhão").
 * Servidor é a fonte de verdade; o cliente nunca calcula prêmios.
 *
 * Escada pt-BR de 15 degraus: R$ 1.000 → R$ 1.000.000.
 * Checkpoint de consolação em R$ 100.000 (índice 8).
 */
export const LADDER: readonly number[] = [
  1_000, 2_000, 3_000, 5_000, 10_000, 20_000, 30_000, 50_000,
  100_000, 200_000, 300_000, 400_000, 500_000, 750_000, 1_000_000,
] as const;

export const CHECKPOINT_INDEX = 8; // R$ 100.000
export const QUESTION_TIME_SECONDS = 30;

/** Prêmio (em reais) do degrau dado. */
export function prizeForLadderIndex(index: number): number {
  if (index < 0 || index >= LADDER.length) {
    throw new RangeError(`ladder index inválido: ${index}`);
  }
  return LADDER[index];
}

/** Pontos (XP) para o VENCEDOR que parou no degrau `index`. */
export function pointsForWin(index: number): number {
  // prêmio/1000 + bônus de vitória (500)
  return Math.round(prizeForLadderIndex(index) / 1000) + 500;
}

/**
 * Pontos (XP) para o PERDEDOR: se a escada tinha passado do checkpoint
 * (índice >= CHECKPOINT_INDEX), ele leva a "consolação" de 250 pts; senão, 50.
 */
export function pointsForLoss(farthestReachedIndex: number): number {
  return farthestReachedIndex >= CHECKPOINT_INDEX ? 250 : 50;
}

/** Curva de nível: 1 nível a cada 500 XP, a partir do nível 1. */
export function levelFromXp(xp: number): number {
  if (!Number.isFinite(xp) || xp < 0) return 1;
  return 1 + Math.floor(xp / 500);
}

/**
 * Próximo degrau após resposta correta; undefined se venceu (topo da escada).
 */
export function nextLadderIndex(current: number): number | undefined {
  if (current >= LADDER.length - 1) return undefined;
  return current + 1;
}
