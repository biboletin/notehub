import { useState } from 'react';
import { useT } from '../lib/i18n';
import Icon from './Icon';

/** "#" се маха, интервалите стават "-" (както в шаблона). */
const normalize = (raw) => raw.trim().replace(/^#+/, '').replace(/\s+/g, '-').slice(0, 50);

export default function TagInput({ tags, onChange, error }) {
    const t = useT();
    const [draft, setDraft] = useState('');

    const add = () => {
        const tag = normalize(draft);

        setDraft('');

        if (tag && !tags.some((existing) => existing.toLowerCase() === tag.toLowerCase())) {
            onChange([...tags, tag]);
        }
    };

    return (
        <div>
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-900">
                <span className="text-xs font-medium uppercase tracking-wide text-slate-400">{t('Tags')}</span>

                {tags.map((tag) => (
                    <span
                        key={tag}
                        className="inline-flex items-center gap-1 rounded-full bg-brand-100 px-2.5 py-0.5 text-xs font-medium text-brand-700 dark:bg-brand-900 dark:text-brand-300"
                    >
                        #{tag}
                        <button
                            type="button"
                            onClick={() => onChange(tags.filter((existing) => existing !== tag))}
                            aria-label={t('Remove tag :tag', { tag })}
                            className="ml-0.5 rounded-full p-0.5 hover:bg-brand-200 dark:hover:bg-brand-800"
                        >
                            <Icon name="x" className="h-3 w-3" strokeWidth={3} />
                        </button>
                    </span>
                ))}

                <input
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onBlur={add}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ',') {
                            e.preventDefault();
                            add();
                        } else if (e.key === 'Backspace' && !draft && tags.length) {
                            onChange(tags.slice(0, -1));
                        }
                    }}
                    placeholder={t('add a tag + Enter')}
                    aria-label={t('Tags')}
                    className="min-w-[140px] flex-1 border-0 bg-transparent text-sm placeholder:text-slate-400 focus:outline-none focus:ring-0 dark:text-slate-100 dark:placeholder:text-slate-600"
                />
            </div>
            {error && <p role="alert" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-300">{error}</p>}
        </div>
    );
}
