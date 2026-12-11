/**
 * One-shot transform: converts zinc Tailwind tokens in TSX files into
 * light-base + `dark:` variants so the app supports dark/light themes.
 * Two-pass (placeholder tokens) so rule outputs never collide with
 * later pattern matches; word/colon guards keep it idempotent-safe.
 */
import { readFileSync, writeFileSync } from 'node:fs';

const rules = [
  // hover variants
  ['hover:text-white', 'hover:text-zinc-900 dark:hover:text-white'],
  ['hover:bg-zinc-900/60', 'hover:bg-zinc-200/60 dark:hover:bg-zinc-900/60'],
  ['hover:bg-zinc-800', 'hover:bg-zinc-200 dark:hover:bg-zinc-800'],
  ['hover:bg-zinc-700', 'hover:bg-zinc-300 dark:hover:bg-zinc-700'],
  // opacity backgrounds
  ['bg-zinc-950/95', 'bg-zinc-50/95 dark:bg-zinc-950/95'],
  ['bg-zinc-950/80', 'bg-zinc-50/80 dark:bg-zinc-950/80'],
  ['bg-zinc-950/70', 'bg-zinc-50/70 dark:bg-zinc-950/70'],
  ['bg-zinc-950/60', 'bg-zinc-50/60 dark:bg-zinc-950/60'],
  ['bg-zinc-900/70', 'bg-white/70 dark:bg-zinc-900/70'],
  ['bg-zinc-900/60', 'bg-white/60 dark:bg-zinc-900/60'],
  // opacity borders
  ['border-zinc-800/60', 'border-zinc-300/60 dark:border-zinc-800/60'],
  // opacity gradients
  ['to-zinc-950/20', 'to-zinc-50/20 dark:to-zinc-950/20'],
  // plain backgrounds
  ['bg-zinc-950', 'bg-zinc-50 dark:bg-zinc-950'],
  ['bg-zinc-900', 'bg-white dark:bg-zinc-900'],
  ['bg-zinc-800', 'bg-zinc-200 dark:bg-zinc-800'],
  ['bg-zinc-700', 'bg-zinc-300 dark:bg-zinc-700'],
  // plain borders
  ['border-zinc-900', 'border-zinc-300 dark:border-zinc-900'],
  ['border-zinc-800', 'border-zinc-300 dark:border-zinc-800'],
  ['border-zinc-700', 'border-zinc-400 dark:border-zinc-700'],
  ['border-zinc-600', 'border-zinc-400 dark:border-zinc-600'],
  // plain text
  ['text-white', 'text-zinc-900 dark:text-white'],
  ['text-zinc-900', 'text-zinc-500 dark:text-zinc-900'],
  ['text-zinc-700', 'text-zinc-500 dark:text-zinc-700'],
  ['text-zinc-600', 'text-zinc-500 dark:text-zinc-600'],
  ['text-zinc-500', 'text-zinc-500 dark:text-zinc-500'],
  ['text-zinc-400', 'text-zinc-600 dark:text-zinc-400'],
  ['text-zinc-300', 'text-zinc-700 dark:text-zinc-300'],
  ['text-zinc-200', 'text-zinc-800 dark:text-zinc-200'],
  ['text-zinc-100', 'text-zinc-800 dark:text-zinc-100'],
  // gradients from/to
  ['from-zinc-950', 'from-zinc-50 dark:from-zinc-950'],
  ['from-zinc-900', 'from-zinc-200 dark:from-zinc-900'],
  ['from-zinc-800', 'from-zinc-300 dark:from-zinc-800'],
  ['from-zinc-300', 'from-zinc-400 dark:from-zinc-300'],
  ['to-zinc-950', 'to-zinc-50 dark:to-zinc-950'],
  ['to-zinc-900', 'to-zinc-200 dark:to-zinc-900'],
  ['to-zinc-700', 'to-zinc-300 dark:to-zinc-700'],
  ['to-zinc-600', 'to-zinc-400 dark:to-zinc-600'],
  ['to-zinc-500', 'to-zinc-400 dark:to-zinc-500'],
  ['to-zinc-300', 'to-zinc-400 dark:to-zinc-300'],
];

function applyToText(text) {
  let out = text;
  // Pass 1: source pattern -> placeholder token (word/colon guards so
  // `dark:` outputs from prior runs never re-match).
  rules.forEach(([pattern], i) => {
    const escaped = pattern.replace(/[.*+?^${}()|\\]/g, '\\$&');
    const re = new RegExp(`(?<![\\w:])${escaped}(?![\\w/])`, 'g');
    out = out.replace(re, `__RULE${i}__`);
  });
  // Pass 2: expand placeholders to final class strings.
  rules.forEach(([, repl], i) => {
    out = out.split(`__RULE${i}__`).join(repl);
  });
  return out;
}

const files = [
  'src/App.tsx',
  'src/main.tsx',
  'src/components/ErrorBoundary.tsx',
  'src/components/MarkdownBody.tsx',
  'src/components/Navbar.tsx',
  'src/components/ProtectedRoute.tsx',
  'src/pages/Profile.tsx',
  'src/pages/auth/Login.tsx',
  'src/pages/auth/Register.tsx',
  'src/pages/battles/BattleLobby.tsx',
  'src/pages/battles/BattleRoom.tsx',
  'src/pages/detonados/WalkthroughDetail.tsx',
  'src/pages/detonados/WalkthroughsList.tsx',
  'src/pages/quiz/QuizHome.tsx',
  'src/pages/quiz/QuizPlay.tsx',
  'src/pages/ranking/Ranking.tsx',
];

let changed = 0;
for (const rel of files) {
  const text = readFileSync(rel, 'utf8');
  const next = applyToText(text);
  if (next !== text) {
    writeFileSync(rel, next);
    changed += 1;
  }
}
console.log(`transformed ${changed} files`);
