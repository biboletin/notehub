import { Link, useForm, usePage } from '@inertiajs/react';
import Alert from '../../components/Alert';
import Button from '../../components/Button';
import Field from '../../components/Field';
import PageHead from '../../components/PageHead';
import TextInput from '../../components/TextInput';
import GuestLayout from '../../layouts/GuestLayout';
import { useT } from '../../lib/i18n';

export default function ForgotPassword() {
    const t = useT();
    const { status } = usePage().props;
    const form = useForm({ email: '' });

    const submit = (e) => {
        e.preventDefault();
        form.post('/forgot-password');
    };

    return (
        <>
            <PageHead title={t('Reset password')} />

            <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">{t('Forgot your password?')}</h1>
            <p className="mt-2 text-sm text-slate-500">
                {t("Enter your email and we'll send you a link to choose a new password.")}
            </p>

            <form onSubmit={submit} noValidate className="mt-8 space-y-5">
                <Alert type="success">{status}</Alert>

                <Field label={t('Email')} htmlFor="email" error={form.errors.email}>
                    <TextInput
                        id="email"
                        name="email"
                        type="email"
                        icon="mail"
                        autoComplete="email"
                        placeholder="you@example.com"
                        value={form.data.email}
                        onChange={(e) => form.setData('email', e.target.value)}
                        invalid={!!form.errors.email}
                        autoFocus
                    />
                </Field>

                <Button loading={form.processing}>{t('Send reset link')}</Button>
            </form>

            <p className="mt-8 text-center text-sm">
                <Link href="/login" className="font-medium text-slate-500 hover:text-slate-700 hover:underline dark:hover:text-slate-300">
                    {t('Back to sign in')}
                </Link>
            </p>
        </>
    );
}

ForgotPassword.layout = (page) => <GuestLayout>{page}</GuestLayout>;
