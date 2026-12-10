import type { ReactNode } from 'react';

/**
 * Helpers puros de markdown (sem JSX). O componente de renderização
 * vive em `components/MarkdownBody.tsx`.
 */

/**
 * Prefixa URLs de asset com a base do app (dev: '/', prod gh-pages: '/games-hub/').
 */
export function assetUrl(path: string): string {
  if (!path.startsWith('/')) return path;
  const base = import.meta.env.BASE_URL || '/';
  return `${base}${path.replace(/^\/+/, '')}`;
}

/** Gera âncora de heading compatível com a navegação interna (estilo GitHub). */
export function anchorId(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s.-]/gu, '')
    .trim()
    .replace(/\s+/g, '-');
}

/** Serializa children de heading em texto (para âncoras). */
export function headingText(children: ReactNode): string {
  if (typeof children === 'string') return children;
  if (typeof children === 'number') return String(children);
  if (Array.isArray(children)) return children.map(headingText).join('');
  if (children && typeof children === 'object' && 'props' in children) {
    return headingText((children as { props: { children?: ReactNode } }).props.children);
  }
  return '';
}

export interface TocEntry {
  level: 2 | 3;
  text: string;
  id: string;
}

/** Extrai a TOC de um markdown (headings ## e ###). */
export function parseToc(markdown: string): TocEntry[] {
  const out: TocEntry[] = [];
  for (const line of markdown.split('\n')) {
    if (line.startsWith('## ')) {
      const text = line.slice(3).trim();
      out.push({ level: 2, text, id: anchorId(text) });
    } else if (line.startsWith('### ')) {
      const text = line.slice(4).trim();
      out.push({ level: 3, text, id: anchorId(text) });
    }
  }
  return out;
}

/** Extrai os itens de checklist (GFM task-list) na ordem do documento. */
export function parseChecklist(markdown: string): string[] {
  const items: string[] = [];
  for (const line of markdown.split('\n')) {
    const m = line.match(/^\s*-\s*\[[ xX]\]\s*(.*)$/);
    if (m) items.push(m[1].trim());
  }
  return items;
}
