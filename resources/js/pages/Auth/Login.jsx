import { Link, useForm, usePage } from '@inertiajs/react';
import Alert from '../../components/Alert';
import Button from '../../components/Button';
import Checkbox from '../../components/Checkbox';
import Field from '../../components/Field';
import PageHead from '../../components/PageHead';
import PasswordInput from '../../components/PasswordInput';
import TextInput from '../../components/TextInput';
import GuestLayout from '../../layouts/GuestLayout';
import { useT } from '../../lib/i18n';

const REMEMBER_KEY = 'notehub.login.email';

function savedEmail() {
    try {
        return localStorage.getItem(REMEMBER_KEY) ?? '';
    } catch (e) {
        return '';
    }
}

export default function Login() {
    const t = useT();
    const { status, registrationEnabled } = usePage().props;

    const saved = savedEmail();
    const form = useForm({ email: saved, password: '', remember: saved !== '' });

    const submit = (e) => {
        e.preventDefault();

        // Запомня имейла за следващо посещение (поведение от шаблона).
        try {
            if (form.data.remember) localStorage.setItem(REMEMBER_KEY, form.data.email.trim());
            else localStorage.removeItem(REMEMBER_KEY);
        } catch (err) {
            /* localStorage може да е недостъпен */
        }

        form.post('/login', { onFinish: () => form.reset('password') });
    };

    return (
        <>
            <PageHead title={t('Sign in')} />

            <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">{t('Welcome back')}</h1>
            <p className="mt-2 text-sm text-slate-500">{t('Sign in to your account to continue.')}</p>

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

                <Field
                    label={t('Password')}
                    htmlFor="password"
                    error={form.errors.password}
                    action={
                        <Link
                            href="/forgot-password"
                            className="text-xs font-medium text-brand-600 hover:text-brand-700 hover:underline dark:text-brand-400 dark:hover:text-brand-300"
                        >
                            {t('Forgot password?')}
                        </Link>
                    }
                >
                    <PasswordInput
                        id="password"
                        name="password"
                        autoComplete="current-password"
                        placeholder="••••••••"
                        value={form.data.password}
                        onChange={(e) => form.setData('password', e.target.value)}
                        invalid={!!form.errors.password}
                    />
                </Field>

                <Checkbox
                    id="remember"
                    label={t('Remember me for 30 days')}
                    checked={form.data.remember}
                    onChange={(e) => form.setData('remember', e.target.checked)}
                />

                <Button loading={form.processing}>{t('Sign in')}</Button>
            </form>

            {registrationEnabled && (
                <p className="mt-8 text-center text-sm text-slate-500">
                    {t("Don't have an account?")}{' '}
                    <Link
                        href="/register"
                        className="font-semibold text-brand-600 hover:text-brand-700 hover:underline dark:text-brand-400 dark:hover:text-brand-300"
                    >
                        {t('Sign up')}
                    </Link>
                </p>
            )}
        </>
    );
}

Login.layout = (page) => <GuestLayout>{page}</GuestLayout>;
