import { useT } from '../lib/i18n';
import { useTheme } from '../lib/theme';
import Icon from './Icon';

export default function ThemeToggle({ className = '' }) {
    const t = useT();
    const [theme, toggle] = useTheme();

    return (
        <button
            type="button"
            onClick={toggle}
            aria-label={t('Toggle theme')}
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 shadow-sm transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 ${className}`}
        >
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
        </button>
    );
}
