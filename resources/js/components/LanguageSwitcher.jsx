import { router, usePage } from '@inertiajs/react';
import { useT } from '../lib/i18n';

/** Превключвател на езика (BG | EN). Записва избора в профила, сесията и бисквитка. */
export default function LanguageSwitcher({ className = '' }) {
    const t = useT();
    const { locale, locales } = usePage().props;

    const change = (code) => {
        if (code === locale) return;

        router.post('/locale', { locale: code }, { preserveScroll: true, preserveState: true });
    };

    return (
        <div
            role="group"
            aria-label={t('Language')}
            className={`flex h-10 shrink-0 items-center rounded-xl border border-slate-200 bg-white p-1 shadow-sm dark:border-slate-800 dark:bg-slate-900 ${className}`}
        >
            {Object.entries(locales).map(([code, name]) => (
                <button
                    key={code}
                    type="button"
                    onClick={() => change(code)}
                    aria-pressed={code === locale}
                    title={name}
                    className={`h-full rounded-lg px-2.5 text-xs font-semibold uppercase transition ${
                        code === locale
                            ? 'bg-brand-600 text-white'
                            : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
                    }`}
                >
                    {code}
                </button>
            ))}
        </div>
    );
}
