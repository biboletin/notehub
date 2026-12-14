import { usePage } from '@inertiajs/react';
import { useEffect } from 'react';

/** Поддържа <html lang> актуален след смяна на езика без презареждане. */
export default function useDocumentLang() {
    const { locale } = usePage().props;

    useEffect(() => {
        document.documentElement.lang = locale;
    }, [locale]);
}
