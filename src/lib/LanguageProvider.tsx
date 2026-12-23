import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import { createContext, use, useCallback, useEffect, useState, type ReactNode } from 'react';

import { messages, type Language, type Messages } from './messages';

const STORAGE_KEY = 'language';

type LanguageValue = {
  language: Language;
  setLanguage: (language: Language) => void;
  /** The interface text in the current language. */
  t: Messages;
};

const LanguageContext = createContext<LanguageValue | null>(null);

function getPhoneLanguage(): Language {
  return getLocales()[0]?.languageCode === 'ml' ? 'ml' : 'en';
}

async function loadLanguage(): Promise<Language | null> {
  try {
    const saved = await AsyncStorage.getItem(STORAGE_KEY);
    return saved === 'en' || saved === 'ml' ? saved : null;
  } catch {
    return null;
  }
}

/** Uses the language the pilgrim chose last, or the phone's until they choose one. */
export function LanguageProvider({ children }: { children: ReactNode }) {
  const [phoneLanguage] = useState(getPhoneLanguage);
  const [choice, setChoice] = useState<Language | null>(null);
  const language = choice ?? phoneLanguage;

  useEffect(() => {
    // A choice made before the saved one has loaded wins.
    loadLanguage().then((saved) => setChoice((current) => current ?? saved));
  }, []);

  const setLanguage = useCallback((next: Language) => {
    setChoice(next);
    // If this fails, the app opens in the earlier language next time.
    AsyncStorage.setItem(STORAGE_KEY, next).catch(() => {});
  }, []);

  return (
    <LanguageContext value={{ language, setLanguage, t: messages[language] }}>
      {children}
    </LanguageContext>
  );
}

export function useLanguage(): LanguageValue {
  const value = use(LanguageContext);
  if (!value) {
    throw new Error('useLanguage needs a LanguageProvider above it.');
  }
  return value;
}
