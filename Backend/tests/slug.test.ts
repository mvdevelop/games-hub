import { describe, it, expect } from 'vitest';
import { slugify, generateRoomCode } from '../src/utils/slug.js';

describe('slugify', () => {
  it('remove acentos e normaliza', () => {
    expect(slugify('Detonado: Naruto — Ninja!')).toBe('detonado-naruto-ninja');
    expect(slugify('Ação & Reação')).toBe('acao-reacao');
  });

  it('troca espaços por hífens', () => {
    expect(slugify('Hello World')).toBe('hello-world');
  });

  it('trunca em 120 chars', () => {
    expect(slugify('a'.repeat(300)).length).toBe(120);
  });
});

describe('generateRoomCode', () => {
  it('gera 6 chars do alfabeto não ambíguo', () => {
    for (let i = 0; i < 100; i += 1) {
      const code = generateRoomCode();
      expect(code).toHaveLength(6);
      expect(code).toMatch(/^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]+$/);
    }
  });

  it('aceita rng determinístico', () => {
    // rng fixo em 0 → sempre alphabet[0] = 'A'
    const code = generateRoomCode(() => 0);
    expect(code).toBe('AAAAAA');
  });
});
