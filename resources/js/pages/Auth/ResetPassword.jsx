import { useForm } from '@inertiajs/react';
import Button from '../../components/Button';
import Field from '../../components/Field';
import PageHead from '../../components/PageHead';
import PasswordInput from '../../components/PasswordInput';
import TextInput from '../../components/TextInput';
import GuestLayout from '../../layouts/GuestLayout';
import { useT } from '../../lib/i18n';

export default function ResetPassword({ token, email }) {
    const t = useT();
    const form = useForm({ token, email: email ?? '', password: '', password_confirmation: '' });

    const submit = (e) => {
        e.preventDefault();
        form.post('/reset-password', { onFinish: () => form.reset('password', 'password_confirmation') });
    };

    return (
        <>
            <PageHead title={t('Choose a new password')} />

            <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">{t('Choose a new password')}</h1>
            <p className="mt-2 text-sm text-slate-500">{t('At least 8 characters, with a letter and a number.')}</p>

            <form onSubmit={submit} noValidate className="mt-8 space-y-5">
                <Field label={t('Email')} htmlFor="email" error={form.errors.email}>
                    <TextInput
                        id="email"
                        name="email"
                        type="email"
                        icon="mail"
                        autoComplete="email"
                        value={form.data.email}
                        onChange={(e) => form.setData('email', e.target.value)}
                        invalid={!!form.errors.email}
                    />
                </Field>

                <Field label={t('New password')} htmlFor="password" error={form.errors.password}>
                    <PasswordInput
                        id="password"
                        name="password"
                        autoComplete="new-password"
                        value={form.data.password}
                        onChange={(e) => form.setData('password', e.target.value)}
                        invalid={!!form.errors.password}
                        autoFocus
                    />
                </Field>

                <Field label={t('Confirm password')} htmlFor="password_confirmation" error={form.errors.password_confirmation}>
                    <PasswordInput
                        id="password_confirmation"
                        name="password_confirmation"
                        autoComplete="new-password"
                        value={form.data.password_confirmation}
                        onChange={(e) => form.setData('password_confirmation', e.target.value)}
                        invalid={!!form.errors.password_confirmation}
                    />
                </Field>

                <Button loading={form.processing}>{t('Reset password')}</Button>
            </form>
        </>
    );
}

ResetPassword.layout = (page) => <GuestLayout>{page}</GuestLayout>;
