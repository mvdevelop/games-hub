import { describe, it, expect } from 'vitest';
import {
  quizXp,
  streakMultiplierFromStreak,
  levelFromXp,
} from '../src/utils/quizScoring.js';

describe('quizScoring', () => {
  it('retorna 0 para total inválido', () => {
    expect(quizXp(0, 0, 'easy')).toBe(0);
  });

  it('XP easy: correct*5 + bônus de 10', () => {
    // 5 acertos * 5 + 10 = 35
    expect(quizXp(5, 10, 'easy')).toBe(35);
  });

  it('XP medium: correct*10 + 10', () => {
    // 3 * 10 + 10 = 40
    expect(quizXp(3, 10, 'medium')).toBe(40);
  });

  it('XP hard: correct*20 + 10 + bônus de perfeição 50', () => {
    // perfeito em 10 hard: 10*20 + 10 + 50 = 260
    expect(quizXp(10, 10, 'hard')).toBe(260);
    // parcial: 8*20 + 10 = 170 (sem bônus)
    expect(quizXp(8, 10, 'hard')).toBe(170);
  });

  it('multiplicador de streak é aplicado', () => {
    // 5 easy: base 35 * 1.1 = 38.5 → 39
    expect(quizXp(5, 10, 'easy', 1.1)).toBe(39);
  });

  it('correct é limitado a total', () => {
    expect(quizXp(99, 10, 'easy')).toBe(quizXp(10, 10, 'easy'));
  });

  it('streakMultiplierFromStreak cresce por blocos de 5', () => {
    expect(streakMultiplierFromStreak(0)).toBe(1);
    expect(streakMultiplierFromStreak(5)).toBe(1);
    expect(streakMultiplierFromStreak(10)).toBeCloseTo(1.1);
    expect(streakMultiplierFromStreak(15)).toBeCloseTo(1.2);
  });

  it('levelFromXp é re-exportado', () => {
    expect(levelFromXp(500)).toBe(2);
  });
});
