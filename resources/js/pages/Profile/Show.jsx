import { useForm } from '@inertiajs/react';
import Alert from '../../components/Alert';
import Button from '../../components/Button';
import Field from '../../components/Field';
import PageHead from '../../components/PageHead';
import TextInput, { inputClasses } from '../../components/TextInput';
import AppLayout from '../../layouts/AppLayout';
import initials from '../../lib/initials';
import { useT } from '../../lib/i18n';

export default function Show({ profile, stats }) {
    const t = useT();
    const form = useForm({ name: profile.name, email: profile.email, bio: profile.bio ?? '' });

    const submit = (e) => {
        e.preventDefault();
        form.put('/profile', { preserveScroll: true, onSuccess: () => form.defaults() });
    };

    const statCards = [
        [t('Notes'), stats.notes],
        [t('Folders'), stats.folders],
        [t('Shared notes'), stats.shared],
    ];

    return (
        <div className="mx-auto max-w-4xl">
            <PageHead title={t('Profile')} />

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">{t('Profile')}</h1>
            <p className="mt-1 text-sm text-slate-500">{t('Manage your personal details and see your activity at a glance.')}</p>

            <section className="mt-6 grid grid-cols-3 gap-3 sm:gap-4" aria-label={t('Statistics')}>
                {statCards.map(([label, value]) => (
                    <div key={label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 dark:border-slate-800 dark:bg-slate-900">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p>
                        <p className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl dark:text-slate-50">{value}</p>
                    </div>
                ))}
            </section>

            <form onSubmit={submit} noValidate className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center gap-4 border-b border-slate-100 pb-5 dark:border-slate-800">
                    <span
                        aria-hidden="true"
                        className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-xl font-semibold text-white"
                    >
                        {initials(profile.name)}
                    </span>
                    <div className="min-w-0">
                        <p className="truncate text-lg font-semibold text-slate-900 dark:text-slate-50">{profile.name}</p>
                        <p className="truncate text-sm text-slate-500">{profile.email}</p>
                    </div>
                </div>

                <div className="mt-5 space-y-5">
                    <Field label={t('Name')} htmlFor="name" error={form.errors.name}>
                        <TextInput
                            id="name"
                            maxLength={60}
                            autoComplete="name"
                            value={form.data.name}
                            onChange={(e) => form.setData('name', e.target.value)}
                            invalid={!!form.errors.name}
                        />
                    </Field>

                    <Field label={t('Email')} htmlFor="email" error={form.errors.email}>
                        <TextInput
                            id="email"
                            type="email"
                            autoComplete="email"
                            value={form.data.email}
                            onChange={(e) => form.setData('email', e.target.value)}
                            invalid={!!form.errors.email}
                        />
                    </Field>

                    <Field
                        label={t('About me')}
                        htmlFor="bio"
                        error={form.errors.bio}
                        action={<span className="text-xs text-slate-400">{form.data.bio.length}/160</span>}
                    >
                        <textarea
                            id="bio"
                            rows={3}
                            maxLength={160}
                            placeholder={t('A few words about you (optional)')}
                            value={form.data.bio}
                            onChange={(e) => form.setData('bio', e.target.value)}
                            className={`${inputClasses} border-slate-300 px-3.5 focus:border-brand-500 focus:ring-brand-500/30 dark:border-slate-700`}
                        />
                    </Field>
                </div>

                <div className="mt-6 flex flex-col-reverse items-stretch gap-2 sm:flex-row sm:items-center sm:justify-end sm:gap-3">
                    {form.recentlySuccessful && <Alert type="success" className="py-2">{t('Profile saved.')}</Alert>}
                    <Button type="button" variant="secondary" onClick={() => form.reset()} disabled={!form.isDirty} className="sm:w-auto sm:px-5">
                        {t('Cancel')}
                    </Button>
                    <Button loading={form.processing} disabled={!form.isDirty} className="sm:w-auto sm:px-5">
                        {t('Save changes')}
                    </Button>
                </div>
            </form>
        </div>
    );
}

Show.layout = (page) => <AppLayout>{page}</AppLayout>;
