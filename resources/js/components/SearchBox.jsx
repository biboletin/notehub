import { router, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import { useT } from '../lib/i18n';
import { clean } from '../lib/query';
import Icon from './Icon';

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

/** Търсене в хедъра. На страница "Бележки" запазва другите филтри; Ctrl/⌘+K фокусира полето. */
export default function SearchBox() {
    const t = useT();
    const { filters } = usePage().props; // има го само на страницата с бележки
    const [value, setValue] = useState(filters?.q ?? '');
    const input = useRef(null);
    const timer = useRef(null);

    useEffect(() => setValue(filters?.q ?? ''), [filters?.q]);

    useEffect(() => {
        const onKeyDown = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                input.current?.focus();
                input.current?.select();
            }
        };

        document.addEventListener('keydown', onKeyDown);

        return () => document.removeEventListener('keydown', onKeyDown);
    }, []);

    useEffect(() => () => clearTimeout(timer.current), []);

    const change = (next) => {
        setValue(next);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => {
            router.get('/notes', clean({ ...(filters ?? {}), q: next.trim() }), {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            });
        }, 250);
    };

    return (
        <div className="relative w-full min-w-0 max-w-sm flex-1">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                <Icon name="search" className="h-4 w-4" strokeWidth={2} />
            </span>
            <input
                ref={input}
                type="search"
                value={value}
                onChange={(e) => change(e.target.value)}
                placeholder={t('Search...')}
                aria-label={t('Search...')}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-10 pr-16 text-sm placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/30 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-600 dark:focus:bg-slate-900"
            />
            <span className="pointer-events-none absolute right-2 top-1/2 hidden -translate-y-1/2 items-center gap-0.5 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-400 sm:flex dark:border-slate-700 dark:bg-slate-900">
                {isMac ? '⌘' : 'Ctrl'}K
            </span>
        </div>
    );
}
