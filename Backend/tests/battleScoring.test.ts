import { describe, it, expect } from 'vitest';
import {
  LADDER,
  CHECKPOINT_INDEX,
  prizeForLadderIndex,
  pointsForWin,
  pointsForLoss,
  levelFromXp,
  nextLadderIndex,
} from '../src/utils/battleScoring.js';

describe('battleScoring', () => {
  it('exposição da escada tem 15 degraus e começa em 1000', () => {
    expect(LADDER.length).toBe(15);
    expect(LADDER[0]).toBe(1000);
    expect(LADDER[LADDER.length - 1]).toBe(1_000_000);
  });

  it('prizeForLadderIndex retorna o valor do degrau', () => {
    expect(prizeForLadderIndex(0)).toBe(1000);
    expect(prizeForLadderIndex(CHECKPOINT_INDEX)).toBe(100_000);
    expect(prizeForLadderIndex(14)).toBe(1_000_000);
  });

  it('prizeForLadderIndex lança em índice inválido', () => {
    expect(() => prizeForLadderIndex(-1)).toThrow();
    expect(() => prizeForLadderIndex(15)).toThrow();
  });

  it('pointsForWin é prêmio/1000 + bônus de 500', () => {
    // 1000/1000 = 1 → 1 + 500 = 501
    expect(pointsForWin(0)).toBe(501);
    // 1_000_000/1000 = 1000 → 1000 + 500 = 1500
    expect(pointsForWin(14)).toBe(1_500);
  });

  it('pointsForLoss aplica a regra de checkpoint', () => {
    // antes do checkpoint (índice < 8) → 50
    expect(pointsForLoss(0)).toBe(50);
    expect(pointsForLoss(CHECKPOINT_INDEX - 1)).toBe(50);
    // no/after checkpoint → 250
    expect(pointsForLoss(CHECKPOINT_INDEX)).toBe(250);
    expect(pointsForLoss(14)).toBe(250);
  });

  it('levelFromXp segue a curva de 500 XP por nível', () => {
    expect(levelFromXp(0)).toBe(1);
    expect(levelFromXp(499)).toBe(1);
    expect(levelFromXp(500)).toBe(2);
    expect(levelFromXp(1000)).toBe(3);
  });

  it('levelFromXp trata entrada inválida', () => {
    expect(levelFromXp(NaN)).toBe(1);
    expect(levelFromXp(-100)).toBe(1);
  });

  it('nextLadderIndex avança 1 e retorna undefined no topo', () => {
    expect(nextLadderIndex(0)).toBe(1);
    expect(nextLadderIndex(13)).toBe(14);
    expect(nextLadderIndex(14)).toBeUndefined();
  });
});
