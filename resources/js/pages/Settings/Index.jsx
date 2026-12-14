import { router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import Button from '../../components/Button';
import Card from '../../components/Card';
import LanguageSwitcher from '../../components/LanguageSwitcher';
import PageHead from '../../components/PageHead';
import PasswordForm from '../../components/settings/PasswordForm';
import TwoFactorPanel from '../../components/settings/TwoFactorPanel';
import Switch from '../../components/Switch';
import AppLayout from '../../layouts/AppLayout';
import { useT } from '../../lib/i18n';
import { applyTheme, useTheme } from '../../lib/theme';

function Section({ title, children }) {
    return (
        <Card>
            <h2 className="mb-5 text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</h2>
            <div className="space-y-6 divide-y divide-slate-100 dark:divide-slate-800 [&>*:not(:first-child)]:pt-6">{children}</div>
        </Card>
    );
}

function Row({ title, description, children }) {
    return (
        <div className="flex items-center justify-between gap-4">
            <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-50">{title}</p>
                <p className="mt-0.5 text-sm text-slate-500">{description}</p>
            </div>
            {children}
        </div>
    );
}

export default function Index({ twoFactor }) {
    const t = useT();
    const { auth, registrationEnabled } = usePage().props;
    const [theme] = useTheme();
    const [saving, setSaving] = useState(false);

    const toggleRegistration = (enabled) =>
        router.put('/settings/registration', { enabled }, {
            preserveScroll: true,
            onStart: () => setSaving(true),
            onFinish: () => setSaving(false),
        });

    return (
        <>
            <PageHead title={t('Settings')} />

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">{t('Settings')}</h1>
            <p className="mt-1 text-sm text-slate-500">{t('Appearance, security and your data.')}</p>

            <div className="mt-6 max-w-2xl space-y-6">
                <Section title={t('Appearance')}>
                    <Row title={t('Theme')} description={t('Choose a light or dark interface theme.')}>
                        <div role="group" aria-label={t('Theme')} className="flex shrink-0 gap-2">
                            {[
                                ['light', t('Light')],
                                ['dark', t('Dark')],
                            ].map(([key, label]) => (
                                <button
                                    key={key}
                                    type="button"
                                    onClick={() => applyTheme(key)}
                                    aria-pressed={theme === key}
                                    className={`rounded-xl border px-3.5 py-2 text-sm font-medium transition ${
                                        theme === key
                                            ? 'border-brand-600 bg-brand-600 text-white'
                                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                                    }`}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    </Row>
                    <Row title={t('Language')} description={t('Interface language.')}>
                        <LanguageSwitcher />
                    </Row>
                </Section>

                <Section title={t('Security')}>
                    <PasswordForm />
                    <TwoFactorPanel enabled={twoFactor.enabled} confirmed={twoFactor.confirmed} />
                </Section>

                <Section title={t('Data')}>
                    <Row title={t('Export all notes')} description={t('Downloads a JSON file with all your notes and folders.')}>
                        <a
                            href="/settings/export"
                            download
                            className="shrink-0 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                            {t('Export (.json)')}
                        </a>
                    </Row>
                    <Row title={t('Clear recent')} description={t('Removes the "Recent" list in the sidebar. Notes are not affected.')}>
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => router.delete('/settings/recent', { preserveScroll: true })}
                            className="w-auto px-4 py-2"
                        >
                            {t('Clear')}
                        </Button>
                    </Row>
                </Section>

                {auth.user.is_admin && (
                    <Section title={t('Application')}>
                        <Switch
                            id="registration"
                            label={t('Allow registration')}
                            description={t(
                                'When on, anyone can create an account and sees only their own notes. When off, users are created by an administrator.',
                            )}
                            checked={registrationEnabled}
                            disabled={saving}
                            onChange={toggleRegistration}
                        />
                    </Section>
                )}
            </div>
        </>
    );
}

Index.layout = (page) => <AppLayout>{page}</AppLayout>;
