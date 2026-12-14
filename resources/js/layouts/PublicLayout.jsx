import LanguageSwitcher from '../components/LanguageSwitcher';
import Logo from '../components/Logo';
import ThemeToggle from '../components/ThemeToggle';
import { useT } from '../lib/i18n';
import useDocumentLang from '../lib/useDocumentLang';

/** Layout за публични (споделени) страници: без потребителско меню. */
export default function PublicLayout({ children }) {
    const t = useT();
    useDocumentLang();

    return (
        <>
            <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/85 backdrop-blur dark:border-slate-800 dark:bg-slate-900/85">
                <div className="mx-auto flex max-w-4xl items-center gap-2 px-4 py-3 sm:px-6">
                    <Logo href="/" />
                    <span className="ml-2 rounded-full bg-brand-100 px-2.5 py-0.5 text-xs font-semibold text-brand-700 dark:bg-brand-900 dark:text-brand-300">
                        {t('Shared')}
                    </span>
                    <div className="ml-auto flex items-center gap-2">
                        <LanguageSwitcher className="h-9" />
                        <ThemeToggle className="h-9 w-9" />
                    </div>
                </div>
            </header>
            <main className="mx-auto max-w-4xl px-4 sm:px-6">{children}</main>
        </>
    );
}
