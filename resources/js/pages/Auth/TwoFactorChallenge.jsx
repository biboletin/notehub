import { Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
import Button from '../../components/Button';
import Field from '../../components/Field';
import PageHead from '../../components/PageHead';
import { inputClasses } from '../../components/TextInput';
import GuestLayout from '../../layouts/GuestLayout';
import { useT } from '../../lib/i18n';

export default function TwoFactorChallenge() {
    const t = useT();
    const [recovery, setRecovery] = useState(false);
    const form = useForm({ code: '', recovery_code: '' });

    const field = recovery ? 'recovery_code' : 'code';

    const toggleMode = () => {
        form.reset();
        form.clearErrors();
        setRecovery((value) => !value);
    };

    const submit = (e) => {
        e.preventDefault();
        form.post('/two-factor-challenge');
    };

    return (
        <>
            <PageHead title={t('Two-factor authentication')} />

            <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                {t('Two-factor authentication')}
            </h1>
            <p className="mt-2 text-sm text-slate-500">
                {recovery
                    ? t('Enter one of your emergency recovery codes.')
                    : t('Enter the code from your authenticator app.')}
            </p>

            <form onSubmit={submit} noValidate className="mt-8 space-y-5">
                <Field
                    label={recovery ? t('Recovery code') : t('Authentication code')}
                    htmlFor={field}
                    error={form.errors[field]}
                >
                    <input
                        id={field}
                        name={field}
                        type="text"
                        inputMode={recovery ? 'text' : 'numeric'}
                        autoComplete="one-time-code"
                        placeholder={recovery ? 'abcde-12345' : '123456'}
                        value={form.data[field]}
                        onChange={(e) => form.setData(field, e.target.value)}
                        aria-invalid={!!form.errors[field] || undefined}
                        className={`${inputClasses} px-3.5 text-center font-mono text-lg tracking-widest ${
                            form.errors[field]
                                ? 'border-red-400 focus:border-red-500 focus:ring-red-500/30'
                                : 'border-slate-300 focus:border-brand-500 focus:ring-brand-500/30 dark:border-slate-700'
                        }`}
                        autoFocus
                    />
                </Field>

                <Button loading={form.processing}>{t('Confirm')}</Button>

                <div className="flex items-center justify-between text-sm">
                    <button
                        type="button"
                        onClick={toggleMode}
                        className="font-medium text-brand-600 hover:underline dark:text-brand-400"
                    >
                        {recovery ? t('Use an authentication code') : t('Use a recovery code')}
                    </button>
                    <Link href="/login" className="text-slate-500 hover:text-slate-700 hover:underline dark:hover:text-slate-300">
                        {t('Back')}
                    </Link>
                </div>
            </form>
        </>
    );
}

TwoFactorChallenge.layout = (page) => <GuestLayout>{page}</GuestLayout>;
