import { useSyncExternalStore } from 'react';

const KEY = 'notehub.theme';
const EVENT = 'themechange';

export function currentTheme() {
    return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

export function applyTheme(theme) {
    document.documentElement.classList.toggle('dark', theme === 'dark');

    try {
        localStorage.setItem(KEY, theme);
    } catch (e) {
        /* localStorage може да е недостъпен */
    }

    window.dispatchEvent(new CustomEvent(EVENT, { detail: { theme } }));
}

function subscribe(callback) {
    window.addEventListener(EVENT, callback);

    return () => window.removeEventListener(EVENT, callback);
}

/** [theme, toggle] — "light" | "dark". Началната тема се задава от inline скрипта в app.blade.php. */
export function useTheme() {
    const theme = useSyncExternalStore(subscribe, currentTheme, () => 'light');

    return [theme, () => applyTheme(theme === 'dark' ? 'light' : 'dark')];
}
