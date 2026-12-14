const INTL_LOCALES = { bg: 'bg-BG', en: 'en-US' };

export function formatShortDate(iso, locale) {
    try {
        return new Intl.DateTimeFormat(INTL_LOCALES[locale] ?? locale, {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        }).format(new Date(iso));
    } catch (e) {
        return '';
    }
}

export function formatLongDate(iso, locale) {
    try {
        return new Intl.DateTimeFormat(INTL_LOCALES[locale] ?? locale, {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        }).format(new Date(iso));
    } catch (e) {
        return '';
    }
}
