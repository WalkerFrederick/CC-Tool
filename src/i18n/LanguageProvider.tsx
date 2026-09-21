import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Language, languages, setRuntimeLanguage } from './core';

function detect(): Language {
  try {
    const code = Intl.DateTimeFormat()
      .resolvedOptions()
      .locale.toLowerCase()
      .split(/[-_]/)[0];
    return languages.some(item => item.code === code)
      ? (code as Language)
      : 'en';
  } catch {
    return 'en';
  }
}
type Context = {
  language: Language;
  setLanguage: (language: Language) => Promise<void>;
};
const LanguageContext = createContext<Context | undefined>(undefined);
export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, update] = useState<Language>(detect);
  const changed = useRef(false);
  const writes = useRef(Promise.resolve());
  setRuntimeLanguage(language);
  useEffect(() => {
    let alive = true;
    void AsyncStorage.getItem('language')
      .then(saved => {
        if (
          alive &&
          !changed.current &&
          languages.some(item => item.code === saved)
        )
          update(saved as Language);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  const setLanguage = async (next: Language) => {
    changed.current = true;
    setRuntimeLanguage(next);
    update(next);
    // Keep rapid language changes ordered, even on slow storage.
    writes.current = writes.current
      .catch(() => {})
      .then(() => AsyncStorage.setItem('language', next));
    await writes.current.catch(() => {});
  };
  return (
    <LanguageContext.Provider value={{ language, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}
export function useLanguage() {
  const value = useContext(LanguageContext);
  if (!value) throw new Error('useLanguage must be inside LanguageProvider');
  return value;
}
