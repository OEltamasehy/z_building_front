import React, { createContext, useContext, useEffect, useState } from 'react';
import { translations, type Language } from '@/localization';

interface TranslationContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
}

const TranslationContext = createContext<TranslationContextValue | null>(null);

function getInitialLanguage(): Language {
  // Z is Arabic-first: Arabic unless English was chosen.
  if (typeof window === 'undefined') return 'ar';
  return localStorage.getItem('zAdminLang') === 'en' ? 'en' : 'ar';
}

function resolve(dict: unknown, path: string): string | undefined {
  const value = path.split('.').reduce<unknown>((acc, key) => {
    if (acc && typeof acc === 'object' && key in (acc as Record<string, unknown>)) {
      return (acc as Record<string, unknown>)[key];
    }
    return undefined;
  }, dict);
  return typeof value === 'string' ? value : undefined;
}

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>(getInitialLanguage);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem('zAdminLang', language);
  }, [language]);

  const t = (key: string, vars?: Record<string, string | number>) => {
    let text = resolve(translations[language], key) ?? resolve(translations.en, key) ?? key;
    if (vars) {
      for (const [name, value] of Object.entries(vars)) {
        text = text.replace(new RegExp(`{{${name}}}`, 'g'), String(value));
      }
    }
    return text;
  };

  return <TranslationContext.Provider value={{ language, setLanguage, t }}>{children}</TranslationContext.Provider>;
};

export function useTranslation() {
  const ctx = useContext(TranslationContext);
  if (!ctx) throw new Error('useTranslation must be used within LanguageProvider');
  return ctx;
}
