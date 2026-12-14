import { router } from '@inertiajs/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../lib/http';
import { useT } from '../lib/i18n';
import { applyTheme, currentTheme } from '../lib/theme';
import Icon from './Icon';

/** Командна палитра (Ctrl/⌘+K): действия, папки и бележки с търсене по заглавие. */
export default function CommandPalette() {
    const t = useT();
    const dialog = useRef(null);
    const list = useRef(null);
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [data, setData] = useState({ folders: [], notes: [] });
    const [active, setActive] = useState(0);

    useEffect(() => {
        const onKeyDown = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                setOpen((value) => !value);
            }
        };

        document.addEventListener('keydown', onKeyDown);

        return () => document.removeEventListener('keydown', onKeyDown);
    }, []);

    useEffect(() => {
        const el = dialog.current;

        if (open && !el.open) {
            el.showModal();
            setQuery('');
            setActive(0);
            api('GET', '/palette').then(({ ok, data: payload }) => ok && setData(payload));
        }

        if (!open && el.open) el.close();
    }, [open]);

    const go = (href) => router.visit(href);

    const groups = useMemo(() => {
        const actions = [
            [t('New note'), 'plus', () => go('/notes/create')],
            [t('Go to notes'), 'document', () => go('/notes')],
            [t('Toggle theme'), 'moon', () => applyTheme(currentTheme() === 'dark' ? 'light' : 'dark')],
            [t('Profile'), 'user', () => go('/profile')],
            [t('Settings'), 'cog', () => go('/settings')],
            [t('Sign out'), 'logout', () => router.post('/logout')],
        ].map(([label, icon, run]) => ({ label, icon, run }));

        const folders = data.folders.map((f) => ({ label: f.name, icon: 'document', run: () => go(`/notes?folder=${f.id}`) }));
        const notes = data.notes.map((n) => ({ label: n.title, icon: 'document', run: () => go(`/notes/${n.id}`) }));

        const q = query.trim().toLowerCase();
        const match = (items) => (q ? items.filter((item) => item.label.toLowerCase().includes(q)) : items);

        return [
            [t('Actions'), match(actions)],
            [t('Folders'), match(folders)],
            [t('Notes'), match(notes).slice(0, q ? 20 : 8)],
        ].filter(([, items]) => items.length > 0);
    }, [data, query, t]);

    const flat = groups.flatMap(([, items]) => items);

    useEffect(() => setActive(0), [query]);

    useEffect(() => {
        list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
    }, [active]);

    const choose = (item) => {
        setOpen(false);
        item.run();
    };

    const onKeyDown = (e) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActive((i) => (flat.length ? (i + 1) % flat.length : 0));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActive((i) => (flat.length ? (i - 1 + flat.length) % flat.length : 0));
        } else if (e.key === 'Enter' && flat[active]) {
            e.preventDefault();
            choose(flat[active]);
        }
    };

    let index = -1;

    return (
        <dialog
            ref={dialog}
            aria-label={t('Command palette')}
            onClose={() => setOpen(false)}
            onClick={(e) => e.target === dialog.current && setOpen(false)}
            className="mx-auto mt-[12vh] w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-0 text-slate-800 shadow-2xl backdrop:bg-slate-900/50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
        >
            {open && (
                <div onKeyDown={onKeyDown}>
                    <div className="flex items-center gap-3 border-b border-slate-100 px-4 dark:border-slate-800">
                        <Icon name="search" className="h-5 w-5 shrink-0 text-slate-400" />
                        <input
                            type="text"
                            role="combobox"
                            aria-expanded="true"
                            aria-controls="palette-list"
                            aria-activedescendant={flat.length ? `palette-item-${active}` : undefined}
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder={t('Type a command or search...')}
                            className="w-full border-0 bg-transparent py-4 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-0 dark:placeholder:text-slate-600"
                            autoFocus
                        />
                        <kbd className="rounded-md border border-slate-200 px-1.5 py-0.5 text-[10px] font-medium text-slate-400 dark:border-slate-700">Esc</kbd>
                    </div>

                    <div ref={list} id="palette-list" role="listbox" className="max-h-80 overflow-y-auto p-2">
                        {flat.length === 0 && <p className="px-3 py-8 text-center text-sm text-slate-500">{t('No results')}</p>}

                        {groups.map(([title, items]) => (
                            <div key={title} role="group" aria-label={title}>
                                <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">{title}</p>
                                {items.map((item) => {
                                    index += 1;
                                    const i = index;

                                    return (
                                        <div
                                            key={`${title}-${i}`}
                                            id={`palette-item-${i}`}
                                            role="option"
                                            aria-selected={i === active}
                                            onMouseMove={() => setActive(i)}
                                            onClick={() => choose(item)}
                                            className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm ${
                                                i === active ? 'bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300' : ''
                                            }`}
                                        >
                                            <Icon name={item.icon} className="h-4 w-4 shrink-0 text-slate-400" />
                                            <span className="truncate">{item.label}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </dialog>
    );
}
