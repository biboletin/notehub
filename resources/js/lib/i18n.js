import { usePage } from '@inertiajs/react';
import { useCallback } from 'react';

/**
 * Превод по ключ (самият английски текст), както в Laravel `__()`.
 * Преводите идват от lang/{locale}.json през споделения prop "translations".
 * Параметрите се заместват като в Laravel: t('Hello :name', { name: 'Ана' }).
 */
export function useT() {
    const { translations } = usePage().props;

    return useCallback(
        (key, params = {}) => {
            let text = translations?.[key] ?? key;

            for (const [name, value] of Object.entries(params)) {
                text = text.replaceAll(`:${name}`, String(value));
            }

            return text;
        },
        [translations],
    );
}
