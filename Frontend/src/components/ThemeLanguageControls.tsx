import { useTranslation } from 'react-i18next';
import { useEffect, useRef, useState } from 'react';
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
  const languageRef = useRef<HTMLDivElement>(null);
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

  useEffect(() => {
    if (!langOpen) return;
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (languageRef.current && !languageRef.current.contains(event.target as Node)) setLangOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLangOpen(false);
    };
    document.addEventListener('mousedown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('mousedown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [langOpen]);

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
        className="flex min-h-11 min-w-11 items-center justify-center rounded-full border border-gh-border bg-gh-surface-raised text-gh-text-muted transition-colors hover:border-gh-primary/60 hover:text-gh-primary"
      >
        {theme === 'dark' ? <FaSun size={14} /> : <FaMoon size={14} />}
      </button>

      {/* Idioma */}
      <div ref={languageRef} className="relative">
        <button
          type="button"
          onClick={() => setLangOpen((v) => !v)}
          aria-label={t('language.label')}
          title={t('language.label')}
          aria-haspopup="menu"
          aria-expanded={langOpen}
          className="flex min-h-11 items-center gap-1.5 rounded-full border border-gh-border bg-gh-surface-raised px-3 text-xs font-semibold uppercase text-gh-text-muted transition-colors hover:border-gh-primary/60 hover:text-gh-primary"
        >
          <FaLanguage size={13} />
          {lang}
        </button>
        {langOpen && (
          <div
            role="menu"
            className="absolute top-full z-50 mt-2 min-w-32 rounded-gh-lg border border-gh-border bg-gh-surface p-1.5 shadow-xl"
          >
            {LANGUAGES.map((l) => (
              <button
                key={l.code}
                type="button"
                role="menuitem"
                onClick={() => switchLang(l.code)}
                className={`flex min-h-11 w-full items-center justify-between rounded-gh-md px-3 py-1.5 text-sm transition-colors ${
                  lang === l.code
                    ? 'bg-gh-primary-muted font-semibold text-gh-primary'
                    : 'text-gh-text-muted hover:bg-gh-surface-raised hover:text-gh-text'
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
