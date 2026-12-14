import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import { useT } from '../../lib/i18n';
import Button from '../Button';
import Field from '../Field';
import PasswordInput from '../PasswordInput';

export default function PasswordForm() {
    const t = useT();
    const [open, setOpen] = useState(false);
    const form = useForm({ current_password: '', password: '', password_confirmation: '' });

    const close = () => {
        form.reset();
        form.clearErrors();
        setOpen(false);
    };

    const submit = (e) => {
        e.preventDefault();
        form.put('/settings/password', { preserveScroll: true, onSuccess: close });
    };

    const field = (name, label, autoComplete) => (
        <Field label={label} htmlFor={name} error={form.errors[name]}>
            <PasswordInput
                id={name}
                autoComplete={autoComplete}
                value={form.data[name]}
                onChange={(e) => form.setData(name, e.target.value)}
                invalid={!!form.errors[name]}
            />
        </Field>
    );

    return (
        <div>
            <div className="flex items-center justify-between gap-4">
                <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-50">{t('Password')}</p>
                    <p className="mt-0.5 text-sm text-slate-500">
                        {form.recentlySuccessful ? t('Password changed.') : t('Change your password regularly and use a unique one.')}
                    </p>
                </div>
                {!open && (
                    <Button type="button" variant="secondary" onClick={() => setOpen(true)} aria-expanded={false} className="w-auto px-4 py-2">
                        {t('Change')}
                    </Button>
                )}
            </div>

            {open && (
                <form onSubmit={submit} noValidate className="mt-4 max-w-sm space-y-4">
                    {field('current_password', t('Current password'), 'current-password')}
                    {field('password', t('New password'), 'new-password')}
                    <p className="-mt-2 text-xs text-slate-500">{t('At least 8 characters, with a letter and a number.')}</p>
                    {field('password_confirmation', t('Confirm new password'), 'new-password')}

                    <div className="flex gap-3">
                        <Button type="button" variant="secondary" onClick={close} className="py-2.5">
                            {t('Cancel')}
                        </Button>
                        <Button loading={form.processing} className="py-2.5">
                            {t('Save password')}
                        </Button>
                    </div>
                </form>
            )}
        </div>
    );
}
