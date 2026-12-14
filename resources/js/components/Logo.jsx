import { Link, usePage } from '@inertiajs/react';
import Icon from './Icon';

/**
 * Логото на NoteHub.
 * variant="light" — върху тъмен фон (брандинг панела), "default" — в хедъра/мобилно.
 */
export default function Logo({ href = '/', variant = 'default', hideTextOnMobile = false, className = '' }) {
    const { appName } = usePage().props;
    const light = variant === 'light';

    return (
        <Link href={href} className={`flex shrink-0 items-center gap-2.5 ${className}`}>
            <span
                className={
                    light
                        ? 'flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500 text-white shadow-lg shadow-brand-500/30'
                        : 'flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm'
                }
            >
                <Icon name="pencil" strokeWidth={2} />
            </span>
            <span
                className={`font-bold tracking-tight ${
                    light ? 'text-xl text-white' : 'text-lg text-slate-900 dark:text-slate-50'
                } ${hideTextOnMobile ? 'hidden sm:block' : ''}`}
            >
                {appName}
            </span>
        </Link>
    );
}
