import { useCallback, useRef, useState } from 'react';
import { api } from '../lib/http';
import { useT } from '../lib/i18n';
import Button from './Button';
import Field from './Field';
import Modal from './Modal';
import PasswordInput from './PasswordInput';

/**
 * Потвърждаване на паролата преди чувствителни действия (изискване на Fortify за 2FA).
 * const { ensure, dialog } = usePasswordConfirm();
 * if (!(await ensure())) return;   // false = отказ
 */
export function usePasswordConfirm() {
    const [open, setOpen] = useState(false);
    const resolver = useRef(null);

    const finish = useCallback((result) => {
        setOpen(false);
        resolver.current?.(result);
        resolver.current = null;
    }, []);

    const ensure = useCallback(async () => {
        const status = await api('GET', '/user/confirmed-password-status');

        if (status.ok && status.data.confirmed) return true;

        return new Promise((resolve) => {
            resolver.current = resolve;
            setOpen(true);
        });
    }, []);

    return { ensure, dialog: <PasswordConfirmDialog open={open} onDone={finish} /> };
}

function PasswordConfirmDialog({ open, onDone }) {
    return (
        <Modal open={open} onClose={() => onDone(false)} labelledBy="confirm-password-title">
            <Form onDone={onDone} />
        </Modal>
    );
}

function Form({ onDone }) {
    const t = useT();
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    const submit = async (e) => {
        e.preventDefault();
        setBusy(true);
        setError('');

        const { ok, data } = await api('POST', '/user/confirm-password', { password });

        setBusy(false);

        if (ok) onDone(true);
        else setError(data.errors?.password?.[0] ?? data.message ?? t('Error'));
    };

    return (
        <form onSubmit={submit} noValidate>
            <h2 id="confirm-password-title" className="text-lg font-semibold text-slate-900 dark:text-slate-50">
                {t('Confirm your password')}
            </h2>
            <p className="mt-1 text-sm text-slate-500">{t('For security, enter your password to continue.')}</p>

            <div className="mt-4">
                <Field label={t('Password')} htmlFor="confirm-password" error={error}>
                    <PasswordInput
                        id="confirm-password"
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        invalid={!!error}
                        autoFocus
                    />
                </Field>
            </div>

            <div className="mt-6 flex gap-3">
                <Button type="button" variant="secondary" onClick={() => onDone(false)} className="py-2.5">
                    {t('Cancel')}
                </Button>
                <Button loading={busy} disabled={!password} className="py-2.5">
                    {t('Confirm')}
                </Button>
            </div>
        </form>
    );
}
