import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getTranslation } from '../i18n/translations';

const LanguageContext = createContext(null);
const STORAGE_KEY = 'wrist-app-lang';

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === 'en' ? 'en' : 'fr';
  });

  const setLang = useCallback((next) => {
    setLangState(next === 'en' ? 'en' : 'fr');
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, lang);
    document.documentElement.lang = lang;
  }, [lang]);

  const t = useCallback((key) => getTranslation(lang, key), [lang]);

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
