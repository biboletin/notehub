import { Link, useForm } from '@inertiajs/react';
import Button from '../../components/Button';
import Field from '../../components/Field';
import PageHead from '../../components/PageHead';
import PasswordInput from '../../components/PasswordInput';
import TextInput from '../../components/TextInput';
import GuestLayout from '../../layouts/GuestLayout';
import { useT } from '../../lib/i18n';

export default function Register() {
    const t = useT();
    const form = useForm({ name: '', email: '', password: '', password_confirmation: '' });

    const submit = (e) => {
        e.preventDefault();
        form.post('/register', { onFinish: () => form.reset('password', 'password_confirmation') });
    };

    return (
        <>
            <PageHead title={t('Create account')} />

            <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">{t('Create account')}</h1>
            <p className="mt-2 text-sm text-slate-500">{t('Start organizing your notes in minutes.')}</p>

            <form onSubmit={submit} noValidate className="mt-8 space-y-5">
                <Field label={t('Name')} htmlFor="name" error={form.errors.name}>
                    <TextInput
                        id="name"
                        name="name"
                        icon="user"
                        autoComplete="name"
                        value={form.data.name}
                        onChange={(e) => form.setData('name', e.target.value)}
                        invalid={!!form.errors.name}
                        autoFocus
                    />
                </Field>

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
                    />
                </Field>

                <Field label={t('Password')} htmlFor="password" error={form.errors.password}>
                    <PasswordInput
                        id="password"
                        name="password"
                        autoComplete="new-password"
                        value={form.data.password}
                        onChange={(e) => form.setData('password', e.target.value)}
                        invalid={!!form.errors.password}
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

                <Button loading={form.processing}>{t('Create account')}</Button>
            </form>

            <p className="mt-8 text-center text-sm text-slate-500">
                {t('Already have an account?')}{' '}
                <Link
                    href="/login"
                    className="font-semibold text-brand-600 hover:text-brand-700 hover:underline dark:text-brand-400 dark:hover:text-brand-300"
                >
                    {t('Sign in')}
                </Link>
            </p>
        </>
    );
}

Register.layout = (page) => <GuestLayout>{page}</GuestLayout>;
