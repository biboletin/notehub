import { getLocales } from 'expo-localization';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import bg from '../lang/bg.json';
import { configureApi } from './api';
import { getItem, KEYS, setItem } from './storage';

const DICTIONARIES = { bg, en: {} }; // ключът е самият английски текст

const I18nContext = createContext(null);

function detectLanguage() {
    return getLocales()[0]?.languageCode === 'bg' ? 'bg' : 'en';
}

export function I18nProvider({ children }) {
    const [lang, setLangState] = useState(detectLanguage);

    useEffect(() => {
        getItem(KEYS.lang).then((saved) => {
            if (saved && DICTIONARIES[saved]) setLangState(saved);
        });
    }, []);

    useEffect(() => configureApi({ lang }), [lang]);

    const setLang = useCallback((next) => {
        setLangState(next);
        setItem(KEYS.lang, next);
    }, []);

    const t = useCallback(
        (key, params = {}) => {
            let text = DICTIONARIES[lang][key] ?? key;

            for (const [name, value] of Object.entries(params)) text = text.replaceAll(`:${name}`, String(value));

            return text;
        },
        [lang],
    );

    const value = useMemo(() => ({ t, lang, setLang }), [t, lang, setLang]);

    return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export const useI18n = () => useContext(I18nContext);
export const useT = () => useContext(I18nContext).t;
