import { useMemo, useRef, useState } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { assetUrl, anchorId, headingText, parseChecklist } from '../utils/markdown';

interface MarkdownBodyProps {
  source: string;
  /** Chave de persistência do checklist no localStorage. */
  storageKey?: string;
}

/**
 * Renderiza markdown (GFM) com tema dark, tabelas, imagens lazy
 * e checklist interativa com progresso persistente.
 */
export default function MarkdownBody({ source, storageKey }: MarkdownBodyProps) {
  const checklist = useMemo(() => parseChecklist(source), [source]);

  const [checked, setChecked] = useState<Set<number>>(() => {
    if (!storageKey) return new Set<number>();
    try {
      const raw = localStorage.getItem(storageKey);
      return new Set(raw ? (JSON.parse(raw) as number[]) : []);
    } catch {
      return new Set<number>();
    }
  });

  const toggle = (idx: number): void => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      if (storageKey) localStorage.setItem(storageKey, JSON.stringify([...next]));
      return next;
    });
  };

  const reset = (): void => {
    setChecked(new Set());
    if (storageKey) localStorage.removeItem(storageKey);
  };

  const done = checklist.reduce((acc, _item, i) => acc + (checked.has(i) ? 1 : 0), 0);

  // índice dos itens de task-list, em ordem de documento; resetado a cada render
  const idxRef = useRef(0);
  idxRef.current = 0;

  const components: Components = {
    h2: ({ children, ...props }) => {
      const id = anchorId(headingText(children));
      return (
        <h2 id={id} className="scroll-mt-28" {...props}>
          {children}
        </h2>
      );
    },
    h3: ({ children, ...props }) => {
      const id = anchorId(headingText(children));
      return (
        <h3 id={id} className="scroll-mt-28" {...props}>
          {children}
        </h3>
      );
    },
    img: ({ src, alt, ...props }) => (
      <img
        src={assetUrl(typeof src === 'string' ? src : '')}
        alt={alt ?? ''}
        loading="lazy"
        className="my-4 w-full rounded-xl border border-zinc-300 dark:border-zinc-800"
        {...props}
      />
    ),
    input: ({ type, ...props }) => {
      if (type !== 'checkbox') return <input type={type} {...props} />;
      const idx = idxRef.current;
      idxRef.current += 1;
      const isChecked = checked.has(idx);
      return (
        <label className="mt-1 flex shrink-0 cursor-pointer items-center">
          <input
            type="checkbox"
            checked={isChecked}
            onChange={() => toggle(idx)}
            aria-label={`Marcar item ${idx + 1} da checklist`}
            className="h-5 w-5 cursor-pointer accent-blue-500"
          />
        </label>
      );
    },
    li: ({ className, children, ...props }) => {
      if (typeof className === 'string' && className.includes('task-list-item')) {
        return (
          <li className="flex items-start gap-3 rounded-lg border border-zinc-300 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/60 px-3 py-2">
            {children}
          </li>
        );
      }
      return (
        <li {...props}>
          {children}
        </li>
      );
    },
    table: ({ children, ...props }) => (
      <div className="my-4 overflow-x-auto rounded-lg border border-zinc-300 dark:border-zinc-800">
        <table className="min-w-full text-sm" {...props}>
          {children}
        </table>
      </div>
    ),
    th: ({ children, ...props }) => (
      <th className="bg-white dark:bg-zinc-900 px-4 py-2.5 text-left font-semibold text-zinc-800 dark:text-zinc-200" {...props}>
        {children}
      </th>
    ),
    td: ({ children, ...props }) => (
      <td className="px-4 py-2.5 align-top text-zinc-700 dark:text-zinc-300" {...props}>
        {children}
      </td>
    ),
    tr: ({ children, ...props }) => (
      <tr className="border-b border-zinc-300/60 dark:border-zinc-800/60 last:border-0" {...props}>
        {children}
      </tr>
    ),
  };

  const progress = checklist.length > 0 ? (done / checklist.length) * 100 : 0;

  return (
    <div>
      <div className="prose prose-invert prose-lg max-w-none prose-p:leading-relaxed prose-blockquote:border-blue-500/50 prose-blockquote:text-zinc-400 prose-strong:text-zinc-100">
        <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
          {source}
        </ReactMarkdown>
      </div>

      {checklist.length > 0 && (
        <div
          className="mt-10 rounded-xl border border-zinc-300 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/60 p-6"
          role="status"
          aria-live="polite"
        >
          <div className="mb-3 flex items-center justify-between">
            <h4 className="text-lg font-semibold text-zinc-900 dark:text-white">Progresso da checklist 100%</h4>
            <span className="text-sm text-zinc-600 dark:text-zinc-400">
              {done} de {checklist.length} concluídos
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all duration-300"
              style={{ width: `${progress}%` }}
              role="progressbar"
              aria-valuenow={Math.round(progress)}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Progresso da checklist"
            />
          </div>
          <button
            type="button"
            onClick={reset}
            className="mt-4 text-sm text-zinc-600 dark:text-zinc-400 underline-offset-4 hover:text-zinc-900 dark:hover:text-white hover:underline"
            aria-label="Reiniciar progresso da checklist"
          >
            Reiniciar progresso
          </button>
        </div>
      )}
    </div>
  );
}
