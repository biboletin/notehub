import SearchBox from '../components/SearchBox';
import CommandPalette from '../components/CommandPalette';
import LanguageSwitcher from '../components/LanguageSwitcher';
import Logo from '../components/Logo';
import ThemeToggle from '../components/ThemeToggle';
import UserMenu from '../components/UserMenu';
import useDocumentLang from '../lib/useDocumentLang';

/** Основен layout за влезли потребители: лепкав хедър + съдържание. */
export default function AppLayout({ children }) {
    useDocumentLang();

    return (
        <>
            <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/85 backdrop-blur dark:border-slate-800 dark:bg-slate-900/85">
                <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-3 sm:gap-3 sm:px-6">
                    <Logo href="/notes" hideTextOnMobile />

                    <div className="ml-auto flex min-w-0 flex-1 items-center justify-end gap-2 sm:gap-3">
                        <SearchBox />
                        <LanguageSwitcher className="h-9" />
                        <ThemeToggle className="h-9 w-9" />
                        <UserMenu />
                    </div>
                </div>
            </header>

            <CommandPalette />

            <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">{children}</main>
        </>
    );
}
