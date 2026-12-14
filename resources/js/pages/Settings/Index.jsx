import { router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import Card from '../../components/Card';
import PageHead from '../../components/PageHead';
import Switch from '../../components/Switch';
import AppLayout from '../../layouts/AppLayout';
import { useT } from '../../lib/i18n';

export default function Index() {
    const t = useT();
    const { auth, registrationEnabled } = usePage().props;
    const [saving, setSaving] = useState(false);

    const toggleRegistration = (enabled) => {
        router.put(
            '/settings/registration',
            { enabled },
            {
                preserveScroll: true,
                onStart: () => setSaving(true),
                onFinish: () => setSaving(false),
            },
        );
    };

    return (
        <>
            <PageHead title={t('Settings')} />

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">{t('Settings')}</h1>

            <div className="mt-6 max-w-2xl space-y-6">
                {auth.user.is_admin ? (
                    <Card>
                        <h2 className="mb-5 text-xs font-semibold uppercase tracking-wider text-slate-500">{t('Application')}</h2>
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
                    </Card>
                ) : (
                    <Card>
                        <p className="text-sm text-slate-500">{t('Account and security settings will appear here.')}</p>
                    </Card>
                )}
            </div>
        </>
    );
}

Index.layout = (page) => <AppLayout>{page}</AppLayout>;
