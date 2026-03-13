'use client';

import { useState, useEffect, useCallback } from 'react';
import { getSavedLanguage, saveLanguage, Language, languages } from '@/i18n/config';
import en from '@/i18n/locales/en.json';
import fr from '@/i18n/locales/fr.json';
import de from '@/i18n/locales/de.json';

type Translations = typeof en;

const translationMap: Record<Language, Translations> = {
  en,
  fr,
  de,
};

function getNestedValue(obj: any, path: string): string {
  const keys = path.split('.');
  let result = obj;
  
  for (const key of keys) {
    if (result?.[key] !== undefined) {
      result = result[key];
    } else {
      return path; // Return path if not found
    }
  }
  
  return typeof result === 'string' ? result : path;
}

export function useI18n() {
  const [language, setLanguageState] = useState<Language>('en');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setLanguageState(getSavedLanguage());
    setMounted(true);
  }, []);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    saveLanguage(lang);
  }, []);

  const t = useCallback(
    (key: string): string => {
      const translations = translationMap[language];
      return getNestedValue(translations, key);
    },
    [language]
  );

  return {
    language,
    setLanguage,
    t,
    languages,
    mounted,
  };
}
