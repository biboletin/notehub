import { Link, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import initials from '../lib/initials';
import { useT } from '../lib/i18n';
import Icon from './Icon';

const itemClasses =
    'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-100 focus:bg-slate-100 focus:outline-none dark:text-slate-300 dark:hover:bg-slate-800 dark:focus:bg-slate-800';

/** Падащо меню на аватара: Настройки, Изход (Профил идва във фаза 2). */
export default function UserMenu() {
    const t = useT();
    const { props, url } = usePage();
    const user = props.auth.user;

    const [open, setOpen] = useState(false);
    const root = useRef(null);
    const button = useRef(null);
    const menu = useRef(null);

    const items = () => Array.from(menu.current?.querySelectorAll('[role="menuitem"]') ?? []);

    useEffect(() => {
        if (!open) return;

        const onPointerDown = (e) => {
            if (!root.current?.contains(e.target)) setOpen(false);
        };
        const onKeyDown = (e) => {
            if (e.key === 'Escape') {
                setOpen(false);
                button.current?.focus();
            }
        };

        document.addEventListener('pointerdown', onPointerDown);
        document.addEventListener('keydown', onKeyDown);

        return () => {
            document.removeEventListener('pointerdown', onPointerDown);
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [open]);

    const openAndFocusFirst = () => {
        setOpen(true);
        requestAnimationFrame(() => items()[0]?.focus());
    };

    const onMenuKeyDown = (e) => {
        const list = items();
        const i = list.indexOf(document.activeElement);
        const move = (index) => {
            e.preventDefault();
            list[(index + list.length) % list.length]?.focus();
        };

        if (e.key === 'ArrowDown') move(i + 1);
        else if (e.key === 'ArrowUp') move(i - 1);
        else if (e.key === 'Home') move(0);
        else if (e.key === 'End') move(list.length - 1);
        else if (e.key === 'Tab') setOpen(false);
    };

    return (
        <div ref={root} className="relative shrink-0">
            <button
                ref={button}
                type="button"
                title={user.name}
                aria-label={t('User menu')}
                aria-haspopup="menu"
                aria-expanded={open}
                onClick={(e) => (open ? setOpen(false) : e.detail === 0 ? openAndFocusFirst() : setOpen(true))}
                onKeyDown={(e) => {
                    if (e.key === 'ArrowDown') {
                        e.preventDefault();
                        openAndFocusFirst();
                    }
                }}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-sm font-semibold text-white transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
            >
                {initials(user.name)}
            </button>

            {open && (
                <div
                    ref={menu}
                    role="menu"
                    aria-label={t('User menu')}
                    onKeyDown={onMenuKeyDown}
                    className="absolute right-0 z-50 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg dark:border-slate-800 dark:bg-slate-900"
                >
                    <div className="px-3 py-2">
                        <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-50">{user.name}</p>
                        <p className="truncate text-xs text-slate-500">{user.email}</p>
                    </div>
                    <div role="separator" className="my-1 h-px bg-slate-200 dark:bg-slate-800" />

                    <Link
                        href="/profile"
                        role="menuitem"
                        aria-current={url.startsWith('/profile') ? 'page' : undefined}
                        className={itemClasses}
                        onClick={() => setOpen(false)}
                    >
                        <Icon name="user" className="h-4 w-4" />
                        {t('Profile')}
                    </Link>

                    <Link
                        href="/settings"
                        role="menuitem"
                        aria-current={url.startsWith('/settings') ? 'page' : undefined}
                        className={itemClasses}
                        onClick={() => setOpen(false)}
                    >
                        <Icon name="cog" className="h-4 w-4" />
                        {t('Settings')}
                    </Link>

                    <div role="separator" className="my-1 h-px bg-slate-200 dark:bg-slate-800" />

                    <Link
                        href="/logout"
                        method="post"
                        as="button"
                        role="menuitem"
                        className={`${itemClasses} text-red-600 hover:bg-red-50 focus:bg-red-50 dark:text-red-300 dark:hover:bg-red-950 dark:focus:bg-red-950`}
                    >
                        <Icon name="logout" className="h-4 w-4" />
                        {t('Sign out')}
                    </Link>
                </div>
            )}
        </div>
    );
}
