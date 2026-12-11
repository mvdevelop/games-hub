import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import { FaMoon, FaSun, FaLanguage, FaCheck } from 'react-icons/fa6';
import { useTheme } from '../contexts/ThemeContext';
import { LANGUAGES, setAppLanguage, type Language } from '../i18n';

/**
 * Controles de tema (dark/light) e idioma — compacto, reaproveitado na
 * navbar (desktop + mobile).
 */
export default function ThemeLanguageControls({ align = 'right' }: { align?: 'left' | 'right' }) {
  const { t } = useTranslation();
  const { theme, toggle } = useTheme();
  const [langOpen, setLangOpen] = useState(false);
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('gh_lang') as Language | null;
      return (saved && (LANGUAGES as readonly { code: Language }[]).some((l) => l.code === saved)
        ? saved
        : 'pt');
    } catch {
      return 'pt';
    }
  });

  const switchLang = (code: Language): void => {
    setLang(code);
    setLangOpen(false);
    setAppLanguage(code);
  };

  return (
    <div className={`flex items-center gap-2 ${align === 'right' ? 'justify-end' : ''}`}>
      {/* Tema */}
      <button
        type="button"
        onClick={toggle}
        aria-label={t('theme.toggle')}
        title={t('theme.toggle')}
        className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-400 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 transition-colors hover:border-blue-500/60"
      >
        {theme === 'dark' ? <FaSun size={14} /> : <FaMoon size={14} />}
      </button>

      {/* Idioma */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setLangOpen((v) => !v)}
          aria-label={t('language.label')}
          title={t('language.label')}
          aria-haspopup="menu"
          aria-expanded={langOpen}
          className="flex h-8 items-center gap-1.5 rounded-full border border-zinc-400 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-2.5 text-xs font-semibold uppercase text-zinc-700 dark:text-zinc-300 transition-colors hover:border-blue-500/60"
        >
          <FaLanguage size={13} />
          {lang}
        </button>
        {langOpen && (
          <div
            role="menu"
            className="absolute top-full z-50 mt-2 min-w-32 rounded-xl border border-zinc-400 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-1.5 shadow-2xl"
          >
            {LANGUAGES.map((l) => (
              <button
                key={l.code}
                type="button"
                role="menuitem"
                onClick={() => switchLang(l.code)}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-sm transition-colors ${
                  lang === l.code
                    ? 'bg-blue-600/15 font-semibold text-blue-500'
                    : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800'
                }`}
              >
                <span>{l.native}</span>
                {lang === l.code && <FaCheck size={12} className="text-blue-500" />}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
