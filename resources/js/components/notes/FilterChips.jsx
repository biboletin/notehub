import { useT } from '../../lib/i18n';

export default function FilterChips({ value, onChange }) {
    const t = useT();
    const options = [
        ['all', t('All')],
        ['code', t('With code')],
        ['image', t('With image')],
        ['link', t('With link')],
    ];

    return (
        <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label={t('Filter')}>
            {options.map(([key, label]) => (
                <button
                    key={key}
                    type="button"
                    onClick={() => onChange(key)}
                    aria-pressed={value === key}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                        value === key
                            ? 'border-brand-600 bg-brand-600 text-white'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:border-slate-600'
                    }`}
                >
                    {label}
                </button>
            ))}
        </div>
    );
}
