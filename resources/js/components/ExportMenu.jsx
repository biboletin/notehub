import { usePage } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import { exportHtml, exportMarkdown, printNote } from '../lib/export';
import { useT } from '../lib/i18n';
import Icon from './Icon';

export default function ExportMenu({ note }) {
    const t = useT();
    const { locale } = usePage().props;
    const [open, setOpen] = useState(false);
    const root = useRef(null);
    const labels = { copy: t('Copy'), copied: t('Copied') };

    useEffect(() => {
        if (!open) return;

        const onPointerDown = (e) => !root.current?.contains(e.target) && setOpen(false);
        const onKeyDown = (e) => e.key === 'Escape' && setOpen(false);

        document.addEventListener('pointerdown', onPointerDown);
        document.addEventListener('keydown', onKeyDown);

        return () => {
            document.removeEventListener('pointerdown', onPointerDown);
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [open]);

    const run = (action) => async () => {
        setOpen(false);

        try {
            await action();
        } catch (e) {
            console.error('[NoteHub] Export error:', e);
        }
    };

    const items = [
        [t('Markdown (.md)'), () => exportMarkdown(note)],
        [t('HTML (.html)'), () => exportHtml(note, locale, labels)],
        [t('Print / PDF'), () => printNote(note, locale, labels)],
    ];

    return (
        <div ref={root} className="relative">
            <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={open}
                onClick={() => setOpen((value) => !value)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
                <Icon name="download" className="h-4 w-4" />
                <span className="hidden sm:inline">{t('Export')}</span>
            </button>

            {open && (
                <div role="menu" className="absolute right-0 z-50 mt-2 w-52 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg dark:border-slate-800 dark:bg-slate-900">
                    {items.map(([label, action]) => (
                        <button
                            key={label}
                            type="button"
                            role="menuitem"
                            onClick={run(action)}
                            className="flex w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-100 focus:bg-slate-100 focus:outline-none dark:text-slate-300 dark:hover:bg-slate-800 dark:focus:bg-slate-800"
                        >
                            {label}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
