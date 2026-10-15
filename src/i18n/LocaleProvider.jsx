import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { translate } from '@/i18n/messages';
import { readVersionedStorage, writeVersionedStorage } from '@/game/session/versionedStorage.js';

const STORAGE_KEY = 'nexus.locale.v2';
const LEGACY_KEY = 'nexus.locale.v1';
/** @type {React.Context<{locale: string, setLocale: (value: string) => void, t: (value: string, values?: Record<string, unknown>) => string}>} */
const LocaleContext = createContext({ locale: 'en', setLocale: (_value) => {}, t: (value, _values) => value });

function loadLocale() {
  try {
    return readVersionedStorage(globalThis.localStorage, STORAGE_KEY, LEGACY_KEY, value => value === 'tr' ? 'tr' : 'en', 'en');
  } catch {
    return 'en';
  }
}

export function LocaleProvider({ children }) {
  const [locale, setLocaleState] = useState(loadLocale);

  const setLocale = useCallback(nextLocale => {
    if (nextLocale !== 'en' && nextLocale !== 'tr') return;
    setLocaleState(nextLocale);
    try { writeVersionedStorage(globalThis.localStorage, STORAGE_KEY, nextLocale); } catch { /* Keep the selected language for this session. */ }
  }, []);

  const t = useCallback((message, values = {}) => translate(locale, message, values), [locale]);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return <LocaleContext.Provider value={{ locale, setLocale, t }}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  return useContext(LocaleContext);
}
