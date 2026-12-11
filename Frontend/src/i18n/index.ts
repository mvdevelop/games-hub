import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { pt } from './locales/pt';
import { en } from './locales/en';
import { es } from './locales/es';
import type { Dict } from './locales/pt';

export type { Dict };

export const SUPPORTED_LANGUAGES = ['pt', 'en', 'es'] as const;
export type Language = (typeof SUPPORTED_LANGUAGES)[number];

const STORAGE_KEY = 'gh_lang';

function initialLanguage(): Language {
  try {
    const saved = localStorage.getItem(STORAGE_KEY) as Language | null;
    if (saved && (SUPPORTED_LANGUAGES as readonly string[]).includes(saved)) return saved;
  } catch {
    /* storage indisponível */
  }
  // idioma base do projeto
  return 'pt';
}

export const LANGUAGES: { code: Language; native: string }[] = [
  { code: 'pt', native: 'Português' },
  { code: 'en', native: 'English' },
  { code: 'es', native: 'Español' },
];

i18n.use(initReactI18next).init({
  resources: {
    pt: { translation: pt },
    en: { translation: en },
    es: { translation: es },
  },
  lng: initialLanguage(),
  fallbackLng: 'pt',
  supportedLngs: SUPPORTED_LANGUAGES,
  interpolation: { escapeValue: false },
  returnNull: false,
});

export function setAppLanguage(lng: Language): void {
  void i18n.changeLanguage(lng);
  try {
    localStorage.setItem(STORAGE_KEY, lng);
  } catch {
    /* persistência opcional */
  }
}

export function getAppLanguage(): Language {
  return (i18n.language as Language) || 'pt';
}

export default i18n;

/** Conveniência para tipos: `t` que conhece a árvore de chaves. */
export type { Dict };
