export const languages = {
  en: 'English',
  fr: 'Français',
  de: 'Deutsch',
} as const;

export type Language = keyof typeof languages;

export const defaultLanguage: Language = 'en';

export const getStorageKey = () => 'app_language';

export const getSavedLanguage = (): Language => {
  if (typeof window === 'undefined') return defaultLanguage;
  
  try {
    const saved = localStorage.getItem(getStorageKey());
    if (saved && saved in languages) {
      return saved as Language;
    }
  } catch {
    // Ignore errors
  }
  
  return defaultLanguage;
};

export const saveLanguage = (lang: Language) => {
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(getStorageKey(), lang);
    } catch {
      // Ignore errors
    }
  }
};
