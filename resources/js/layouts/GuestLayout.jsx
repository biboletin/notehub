import Icon from '../components/Icon';
import LanguageSwitcher from '../components/LanguageSwitcher';
import Logo from '../components/Logo';
import ThemeToggle from '../components/ThemeToggle';
import { useT } from '../lib/i18n';
import useDocumentLang from '../lib/useDocumentLang';

/** Разделен екран за вход, регистрация и възстановяване на парола: брандинг отляво, форма отдясно. */
export default function GuestLayout({ children }) {
    const t = useT();
    useDocumentLang();

    const features = [
        t('Markdown, code and syntax highlighting'),
        t('Images and attachments'),
        t('Quick search and tags'),
    ];

    return (
        <>
            <div className="fixed right-4 top-4 z-50 flex items-center gap-2">
                <LanguageSwitcher />
                <ThemeToggle />
            </div>

            <div className="grid min-h-screen lg:grid-cols-2">
                {/* ===== Брандинг ===== */}
                <div className="relative hidden flex-col justify-between overflow-hidden bg-slate-900 p-12 text-white lg:flex dark:bg-[#0b1020] dark:border-r dark:border-slate-800">
                    <div className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-brand-600/40 blur-3xl" />
                    <div className="absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-fuchsia-600/30 blur-3xl" />

                    <div className="relative">
                        <Logo variant="light" />

                        <h2 className="mt-16 max-w-md text-4xl font-bold leading-tight">
                            {t('All your ideas.')}
                            <br />
                            {t('In one place.')}
                        </h2>
                        <p className="mt-4 max-w-md text-slate-300">
                            {t('Notes, code snippets, images and links — organized, searchable and always at hand.')}
                        </p>

                        <ul className="mt-10 space-y-4 text-sm text-slate-200">
                            {features.map((feature) => (
                                <li key={feature} className="flex items-center gap-3">
                                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-500/20 text-brand-300">
                                        <Icon name="check" className="h-4 w-4" strokeWidth={2.5} />
                                    </span>
                                    {feature}
                                </li>
                            ))}
                        </ul>
                    </div>

                    <p className="relative text-sm text-slate-400">
                        © {new Date().getFullYear()} NoteHub. {t('All rights reserved.')}
                    </p>
                </div>

                {/* ===== Съдържание ===== */}
                <div className="flex items-center justify-center px-4 py-20 sm:px-8 lg:py-12">
                    <div className="w-full max-w-md">
                        <Logo className="mb-8 lg:hidden" />
                        {children}
                    </div>
                </div>
            </div>
        </>
    );
}
